from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Sum, Count
from django.utils import timezone
from datetime import timedelta
from accounts.permissions import IsAdminUser, IsOwnerOrAdmin, IsHeadChef, IsChef, IsHallManager
from menu.models import MenuItem
from coupons.models import Coupon
from .models import Cart, CartItem, Order, OrderItem, Bill
from .serializers import (
    CartSerializer, AddToCartSerializer,
    OrderSerializer, OrderItemSerializer, PlaceOrderSerializer,
    KitchenOrderSerializer, AssignChefSerializer, ChefQueueSerializer,
    BillSerializer
)


class CartView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer

    def get_object(self):
        cart, _ = Cart.objects.get_or_create(user=self.request.user)
        return cart


class AddToCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        menu_item = get_object_or_404(MenuItem, id=serializer.validated_data['menu_item'], is_available=True)
        cart, _ = Cart.objects.get_or_create(user=request.user)

        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, menu_item=menu_item,
            defaults={'quantity': serializer.validated_data['quantity']}
        )
        if not created:
            cart_item.quantity += serializer.validated_data['quantity']
            cart_item.save()

        return Response(CartSerializer(cart).data)


class UpdateCartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        cart = get_object_or_404(Cart, user=request.user)
        cart_item = get_object_or_404(CartItem, id=pk, cart=cart)
        quantity = request.data.get('quantity', 1)

        if quantity <= 0:
            cart_item.delete()
        else:
            cart_item.quantity = quantity
            cart_item.save()

        return Response(CartSerializer(cart).data)

    def delete(self, request, pk):
        cart = get_object_or_404(Cart, user=request.user)
        cart_item = get_object_or_404(CartItem, id=pk, cart=cart)
        cart_item.delete()
        return Response(CartSerializer(cart).data)


class ClearCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart = get_object_or_404(Cart, user=request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart).data)


class PlaceOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        cart = get_object_or_404(Cart, user=request.user)
        if not cart.items.exists():
            return Response({"error": "Cart is empty"}, status=status.HTTP_400_BAD_REQUEST)

        subtotal = cart.total
        discount = 0
        coupon = None

        coupon_code = data.get('coupon_code', '').strip()
        if coupon_code:
            try:
                coupon = Coupon.objects.get(code__iexact=coupon_code)
                if coupon.is_valid:
                    discount = coupon.calculate_discount(subtotal)
                    coupon.used_count += 1
                    coupon.save()
                else:
                    return Response({"error": "Coupon is expired or invalid"}, status=status.HTTP_400_BAD_REQUEST)
            except Coupon.DoesNotExist:
                return Response({"error": "Invalid coupon code"}, status=status.HTTP_400_BAD_REQUEST)

        table_id = data.get('table')
        table = None
        if table_id:
            from bookings.models import Table
            table = Table.objects.filter(id=table_id).first()

        order = Order.objects.create(
            user=request.user,
            table=table,
            delivery_address=data['delivery_address'],
            phone=data['phone'],
            payment_method=data['payment_method'],
            subtotal=subtotal,
            discount=discount,
            total=subtotal - discount,
            coupon=coupon,
            notes=data.get('notes', ''),
        )

        # Auto-assign chefs based on category/specialty matching
        from django.contrib.auth import get_user_model
        User = get_user_model()
        chefs = User.objects.filter(role__in=['chef', 'head_chef'], is_active=True)

        for cart_item in cart.items.select_related('menu_item__category'):
            category_name = cart_item.menu_item.category.name if cart_item.menu_item.category else ''
            assigned_chef = chefs.filter(specialty__icontains=category_name).first()
            OrderItem.objects.create(
                order=order,
                menu_item=cart_item.menu_item,
                quantity=cart_item.quantity,
                price=cart_item.menu_item.price,
                assigned_chef=assigned_chef,
            )

        cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_user:
            qs = Order.objects.select_related('user', 'coupon').prefetch_related('items__menu_item').all()
            # Filters for admin
            status_filter = self.request.query_params.get('status')
            if status_filter:
                qs = qs.filter(status=status_filter)
            date_from = self.request.query_params.get('date_from')
            if date_from:
                qs = qs.filter(created_at__date__gte=date_from)
            date_to = self.request.query_params.get('date_to')
            if date_to:
                qs = qs.filter(created_at__date__lte=date_to)
            customer = self.request.query_params.get('customer')
            if customer:
                qs = qs.filter(user__id=customer)
            search = self.request.query_params.get('search')
            if search:
                from django.db.models import Q
                qs = qs.filter(
                    Q(user__username__icontains=search) |
                    Q(user__first_name__icontains=search) |
                    Q(user__last_name__icontains=search) |
                    Q(phone__icontains=search) |
                    Q(id__icontains=search)
                )
            return qs
        return Order.objects.filter(user=user)


class OrderDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_user:
            return Order.objects.all()
        return Order.objects.filter(user=user)

    def update(self, request, *args, **kwargs):
        order = self.get_object()
        if not request.user.is_admin_user:
            if 'status' in request.data and request.data['status'] != 'cancelled':
                return Response({"error": "You can only cancel orders"}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)


class CancelOrderView(APIView):
    """Customer requests order cancellation - all dishes sent to head chef for approval."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, user=request.user)
        if order.status in ('ready', 'delivered', 'cancelled'):
            return Response({"error": "Cannot cancel this order"}, status=status.HTTP_400_BAD_REQUEST)

        # Mark all active dishes as cancel_requested
        active_items = order.items.exclude(dish_status__in=['cancelled', 'served', 'cooked'])
        active_items.update(dish_status='cancel_requested')

        from notifications.models import Notification
        table_info = f" (Table {order.table.number})" if order.table else ""
        Notification.objects.create(
            notification_type='cancel_request',
            title='Order Cancellation Request',
            message=f"Order #{order.id}{table_info}: Customer has requested to cancel the entire order.",
            order=order,
            target_role='head_chef',
        )

        return Response({"message": "Cancellation request sent to head chef for approval"})


class ApproveCancelView(APIView):
    """Head chef approves or rejects order cancellation. Can approve per-dish or whole order."""
    permission_classes = [IsHeadChef]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk)
        action = request.data.get('action')  # 'approve_all', 'reject_all', or 'approve_items'

        if action == 'approve_all':
            order.items.filter(dish_status='cancel_requested').update(dish_status='cancelled')
            # Check if all items cancelled
            if not order.items.exclude(dish_status='cancelled').exists():
                order.status = 'cancelled'
                order.save()
            else:
                # Recalculate
                active_items = order.items.exclude(dish_status='cancelled')
                subtotal = sum(item.subtotal for item in active_items)
                discount = 0
                if order.coupon and order.coupon.is_valid:
                    discount = order.coupon.calculate_discount(subtotal)
                order.subtotal = subtotal
                order.discount = discount
                order.total = subtotal - discount
                order.save()
            return Response({"message": "Cancellation approved", "order": OrderSerializer(order).data})

        elif action == 'reject_all':
            order.items.filter(dish_status='cancel_requested').update(dish_status='cooking')
            return Response({"message": "Cancellation rejected"})

        elif action == 'approve_items':
            # Approve specific items only
            item_ids = request.data.get('item_ids', [])
            order.items.filter(id__in=item_ids, dish_status='cancel_requested').update(dish_status='cancelled')
            order.items.filter(dish_status='cancel_requested').exclude(id__in=item_ids).update(dish_status='cooking')

            if not order.items.exclude(dish_status='cancelled').exists():
                order.status = 'cancelled'
            # Recalculate
            active_items = order.items.exclude(dish_status='cancelled')
            subtotal = sum(item.subtotal for item in active_items)
            discount = 0
            if order.coupon and order.coupon.is_valid:
                discount = order.coupon.calculate_discount(subtotal)
            order.subtotal = subtotal
            order.discount = discount
            order.total = subtotal - discount
            order.save()
            return Response({"message": "Partial cancellation approved", "order": OrderSerializer(order).data})

        return Response({"error": "Invalid action"}, status=status.HTTP_400_BAD_REQUEST)


class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()
        today = now.date()
        month_start = today.replace(day=1)

        total_orders = Order.objects.count()
        today_orders = Order.objects.filter(created_at__date=today).count()

        total_revenue = Order.objects.exclude(status='cancelled').aggregate(
            total=Sum('total'))['total'] or 0
        today_revenue = Order.objects.filter(
            created_at__date=today).exclude(status='cancelled').aggregate(
            total=Sum('total'))['total'] or 0
        month_revenue = Order.objects.filter(
            created_at__date__gte=month_start).exclude(status='cancelled').aggregate(
            total=Sum('total'))['total'] or 0

        pending_orders = Order.objects.filter(status='pending').count()
        preparing_orders = Order.objects.filter(status='preparing').count()
        delivered_orders = Order.objects.filter(status='delivered').count()

        from bookings.models import Booking
        upcoming_bookings = Booking.objects.filter(
            date__gte=today, status__in=['pending', 'confirmed']).count()

        from django.contrib.auth import get_user_model
        User = get_user_model()
        total_customers = User.objects.filter(role='customer').count()

        recent_orders = Order.objects.select_related('user').prefetch_related('items__menu_item')[:10]

        return Response({
            'total_orders': total_orders,
            'today_orders': today_orders,
            'total_revenue': str(total_revenue),
            'today_revenue': str(today_revenue),
            'month_revenue': str(month_revenue),
            'pending_orders': pending_orders,
            'preparing_orders': preparing_orders,
            'delivered_orders': delivered_orders,
            'upcoming_bookings': upcoming_bookings,
            'total_customers': total_customers,
            'recent_orders': OrderSerializer(recent_orders, many=True).data,
        })


class KitchenDisplayView(generics.ListAPIView):
    """Kitchen display: shows active orders with dish statuses. For head chef and chefs."""
    permission_classes = [IsHeadChef | IsChef]
    serializer_class = KitchenOrderSerializer

    def get_queryset(self):
        return Order.objects.filter(
            status__in=['pending', 'confirmed', 'preparing']
        ).select_related('user', 'table').prefetch_related(
            'items__menu_item__category', 'items__assigned_chef'
        ).order_by('created_at')


class AssignChefView(APIView):
    """Head chef assigns a dish (OrderItem) to a specific chef."""
    permission_classes = [IsHeadChef]

    def post(self, request, item_id):
        order_item = get_object_or_404(OrderItem, id=item_id)
        serializer = AssignChefSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        from django.contrib.auth import get_user_model
        User = get_user_model()
        chef = get_object_or_404(User, id=serializer.validated_data['chef_id'], role__in=['chef', 'head_chef'])

        order_item.assigned_chef = chef
        order_item.dish_status = 'cooking'
        order_item.save()

        # Update order status to preparing if it was pending/confirmed
        order = order_item.order
        if order.status in ('pending', 'confirmed'):
            order.status = 'preparing'
            order.save()

        return Response(OrderItemSerializer(order_item).data)


class ChefQueueView(generics.ListAPIView):
    """A chef sees their own dish queue - dishes assigned to them."""
    permission_classes = [IsChef | IsHeadChef]
    serializer_class = ChefQueueSerializer

    def get_queryset(self):
        return OrderItem.objects.filter(
            assigned_chef=self.request.user,
            dish_status__in=['ordered', 'cooking']
        ).select_related('menu_item__category', 'order__table').order_by('order__created_at')


class EditOrderView(APIView):
    """Customer can edit a placed order - add items, change quantity, request dish removal.
    Dish removal/quantity decrease requires head chef approval."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, user=request.user)
        if order.status in ('ready', 'delivered', 'cancelled'):
            return Response({"error": "Cannot edit this order"}, status=status.HTTP_400_BAD_REQUEST)

        action = request.data.get('action')

        if action == 'add_item':
            menu_item_id = request.data.get('menu_item')
            qty = int(request.data.get('quantity', 1))
            menu_item = get_object_or_404(MenuItem, id=menu_item_id, is_available=True)

            existing = order.items.filter(menu_item=menu_item, dish_status__in=['ordered', 'cooking']).first()
            if existing:
                existing.quantity += qty
                existing.save()
                order_item = existing
            else:
                order_item = OrderItem.objects.create(
                    order=order, menu_item=menu_item,
                    quantity=qty, price=menu_item.price,
                )

            # Recalculate totals
            self._recalculate_order(order)
            return Response(OrderSerializer(order).data)

        elif action == 'update_quantity':
            item_id = request.data.get('item_id')
            new_qty = int(request.data.get('quantity', 1))
            order_item = get_object_or_404(OrderItem, id=item_id, order=order)

            if order_item.dish_status in ('cooked', 'served', 'cancelled'):
                return Response({"error": "Cannot modify this dish"}, status=status.HTTP_400_BAD_REQUEST)

            if new_qty > order_item.quantity:
                # Increasing quantity - allowed directly
                order_item.quantity = new_qty
                order_item.save()
                self._recalculate_order(order)
                return Response(OrderSerializer(order).data)
            else:
                # Decreasing quantity - needs head chef approval
                from notifications.models import Notification
                table_info = f" (Table {order.table.number})" if order.table else ""
                Notification.objects.create(
                    notification_type='edit_request',
                    title='Order Edit Request',
                    message=f"Order #{order.id}{table_info}: Customer wants to change {order_item.menu_item.name} quantity from {order_item.quantity} to {new_qty}.",
                    order=order,
                    target_role='head_chef',
                )
                return Response({"message": "Quantity decrease request sent to head chef for approval"})

        elif action == 'remove_item':
            item_id = request.data.get('item_id')
            order_item = get_object_or_404(OrderItem, id=item_id, order=order)

            if order_item.dish_status in ('cooked', 'served', 'cancelled'):
                return Response({"error": "Cannot remove this dish"}, status=status.HTTP_400_BAD_REQUEST)

            order_item.dish_status = 'cancel_requested'
            order_item.save()

            from notifications.models import Notification
            table_info = f" (Table {order.table.number})" if order.table else ""
            Notification.objects.create(
                notification_type='edit_request',
                title='Dish Removal Request',
                message=f"Order #{order.id}{table_info}: Customer wants to remove {order_item.menu_item.name}.",
                order=order,
                target_role='head_chef',
            )
            return Response({"message": "Dish removal request sent to head chef for approval"})

        return Response({"error": "Invalid action. Use: add_item, update_quantity, remove_item"}, status=status.HTTP_400_BAD_REQUEST)

    def _recalculate_order(self, order):
        active_items = order.items.exclude(dish_status='cancelled')
        subtotal = sum(item.subtotal for item in active_items)
        discount = 0
        if order.coupon and order.coupon.is_valid:
            discount = order.coupon.calculate_discount(subtotal)
        order.subtotal = subtotal
        order.discount = discount
        order.total = subtotal - discount
        order.save()


class ApproveEditView(APIView):
    """Head chef approves or rejects an order edit (dish removal or quantity change)."""
    permission_classes = [IsHeadChef]

    def post(self, request, item_id):
        order_item = get_object_or_404(OrderItem, id=item_id)
        action = request.data.get('action')  # 'approve' or 'reject'

        if action == 'approve':
            new_qty = request.data.get('new_quantity')
            if new_qty is not None:
                new_qty = int(new_qty)
                if new_qty <= 0:
                    order_item.dish_status = 'cancelled'
                else:
                    order_item.quantity = new_qty
                order_item.save()
            elif order_item.dish_status == 'cancel_requested':
                order_item.dish_status = 'cancelled'
                order_item.save()

            # Recalculate order totals
            order = order_item.order
            active_items = order.items.exclude(dish_status='cancelled')
            subtotal = sum(item.subtotal for item in active_items)
            discount = 0
            if order.coupon and order.coupon.is_valid:
                discount = order.coupon.calculate_discount(subtotal)
            order.subtotal = subtotal
            order.discount = discount
            order.total = subtotal - discount
            order.save()

            return Response({"message": "Edit approved", "order": OrderSerializer(order).data})

        elif action == 'reject':
            if order_item.dish_status == 'cancel_requested':
                order_item.dish_status = 'cooking'
                order_item.save()
            return Response({"message": "Edit rejected"})

        return Response({"error": "Invalid action. Use: approve, reject"}, status=status.HTTP_400_BAD_REQUEST)


class MarkDishCookedView(APIView):
    """Head chef marks a dish as cooked. When all dishes in an order are cooked, order becomes 'ready'."""
    permission_classes = [IsHeadChef]

    def post(self, request, item_id):
        order_item = get_object_or_404(OrderItem, id=item_id)
        if order_item.dish_status in ('cancelled', 'served'):
            return Response({"error": "Cannot mark this dish as cooked"}, status=status.HTTP_400_BAD_REQUEST)

        order_item.dish_status = 'cooked'
        order_item.save()

        # Check if all active dishes in this order are cooked
        order = order_item.order
        active_items = order.items.exclude(dish_status__in=['cancelled'])
        all_cooked = all(item.dish_status in ('cooked', 'served') for item in active_items)

        if all_cooked:
            order.status = 'ready'
            order.save()

            # Create notification for hall manager
            from notifications.models import Notification
            table_info = f" (Table {order.table.number})" if order.table else ""
            Notification.objects.create(
                notification_type='order_ready',
                title='Order Ready for Serving',
                message=f"Order #{order.id}{table_info} is ready for serving.",
                order=order,
                target_role='hall_manager',
            )

        return Response({
            "dish_status": order_item.dish_status,
            "order_status": order.status,
            "all_cooked": all_cooked,
        })


class RequestBillView(APIView):
    """Customer requests the bill for their order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, user=request.user)
        if hasattr(order, 'bill'):
            return Response(BillSerializer(order.bill).data)

        bill = Bill.objects.create(
            order=order,
            subtotal=order.subtotal,
            discount=order.discount,
            tax=0,
            total=order.total,
        )

        # Notify hall manager
        from notifications.models import Notification
        table_info = f" (Table {order.table.number})" if order.table else ""
        Notification.objects.create(
            notification_type='bill_request',
            title='Bill Requested',
            message=f"Order #{order.id}{table_info}: Customer has requested the bill. Total: Rs.{order.total}",
            order=order,
            target_role='hall_manager',
        )

        return Response(BillSerializer(bill).data, status=status.HTTP_201_CREATED)


class BillListView(generics.ListAPIView):
    """Hall manager sees all pending bills."""
    permission_classes = [IsHallManager]
    serializer_class = BillSerializer

    def get_queryset(self):
        qs = Bill.objects.select_related('order__user', 'order__table').prefetch_related('order__items__menu_item')
        payment_status = self.request.query_params.get('payment_status')
        if payment_status:
            qs = qs.filter(payment_status=payment_status)
        return qs


class MarkBillPaidView(APIView):
    """Hall manager marks a bill as paid."""
    permission_classes = [IsHallManager]

    def post(self, request, pk):
        bill = get_object_or_404(Bill, id=pk)
        if bill.payment_status == 'paid':
            return Response({"error": "Bill already paid"}, status=status.HTTP_400_BAD_REQUEST)

        bill.payment_status = 'paid'
        bill.paid_at = timezone.now()
        bill.save()

        # Update order status to delivered
        order = bill.order
        order.status = 'delivered'
        order.save()

        return Response(BillSerializer(bill).data)
