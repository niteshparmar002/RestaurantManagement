from rest_framework import serializers
from .models import Cart, CartItem, Order, OrderItem, Bill
from menu.serializers import MenuItemSerializer


class CartItemSerializer(serializers.ModelSerializer):
    menu_item_detail = MenuItemSerializer(source='menu_item', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'menu_item', 'menu_item_detail', 'quantity', 'subtotal']


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total', 'item_count']


class AddToCartSerializer(serializers.Serializer):
    menu_item = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, default=1)


class OrderItemSerializer(serializers.ModelSerializer):
    menu_item_name = serializers.CharField(source='menu_item.name', read_only=True)
    menu_item_category = serializers.CharField(source='menu_item.category.name', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    assigned_chef_name = serializers.CharField(source='assigned_chef.username', read_only=True, default=None)

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'menu_item_name', 'menu_item_category', 'quantity', 'price', 'subtotal', 'dish_status', 'assigned_chef', 'assigned_chef_name']
        read_only_fields = ['price']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_full_name = serializers.SerializerMethodField()
    coupon_code = serializers.CharField(source='coupon.code', read_only=True, default=None)

    class Meta:
        model = Order
        fields = [
            'id', 'user', 'user_name', 'user_email', 'user_full_name',
            'table', 'status', 'payment_method',
            'delivery_address', 'phone', 'subtotal', 'discount', 'total',
            'coupon', 'coupon_code', 'notes', 'items', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'subtotal', 'discount', 'total']

    def get_user_full_name(self, obj):
        name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return name or obj.user.username


class PlaceOrderSerializer(serializers.Serializer):
    delivery_address = serializers.CharField()
    phone = serializers.CharField(max_length=15)
    payment_method = serializers.ChoiceField(choices=['cod', 'online', 'card'])
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    notes = serializers.CharField(required=False, allow_blank=True)
    table = serializers.IntegerField(required=False, allow_null=True)


class KitchenOrderSerializer(serializers.ModelSerializer):
    """Serializer for kitchen display - shows orders with dish-level details."""
    items = OrderItemSerializer(many=True, read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    table_number = serializers.IntegerField(source='table.number', read_only=True, default=None)

    class Meta:
        model = Order
        fields = ['id', 'user_name', 'table', 'table_number', 'status', 'items', 'created_at']


class AssignChefSerializer(serializers.Serializer):
    chef_id = serializers.IntegerField()


class ChefQueueSerializer(serializers.ModelSerializer):
    """Serializer for a chef's own dish queue."""
    menu_item_name = serializers.CharField(source='menu_item.name', read_only=True)
    menu_item_category = serializers.CharField(source='menu_item.category.name', read_only=True)
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    table_number = serializers.IntegerField(source='order.table.number', read_only=True, default=None)

    class Meta:
        model = OrderItem
        fields = ['id', 'order_id', 'table_number', 'menu_item', 'menu_item_name', 'menu_item_category', 'quantity', 'dish_status']


class BillSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    table_number = serializers.IntegerField(source='order.table.number', read_only=True, default=None)
    user_name = serializers.CharField(source='order.user.username', read_only=True)
    items = OrderItemSerializer(source='order.items', many=True, read_only=True)

    class Meta:
        model = Bill
        fields = ['id', 'order_id', 'table_number', 'user_name', 'subtotal', 'discount', 'tax', 'total', 'payment_status', 'paid_at', 'items', 'created_at']
