from django.urls import path
from .views import (
    CartView, AddToCartView, UpdateCartItemView, ClearCartView,
    PlaceOrderView, OrderListView, OrderDetailView, AdminDashboardView,
    KitchenDisplayView, AssignChefView, ChefQueueView, MarkDishCookedView,
    EditOrderView, ApproveEditView, CancelOrderView, ApproveCancelView,
    RequestBillView, BillListView, MarkBillPaidView
)

urlpatterns = [
    path('cart/', CartView.as_view(), name='cart'),
    path('cart/add/', AddToCartView.as_view(), name='cart-add'),
    path('cart/item/<int:pk>/', UpdateCartItemView.as_view(), name='cart-item'),
    path('cart/clear/', ClearCartView.as_view(), name='cart-clear'),
    path('orders/', OrderListView.as_view(), name='order-list'),
    path('orders/place/', PlaceOrderView.as_view(), name='place-order'),
    path('orders/<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
    path('kitchen/', KitchenDisplayView.as_view(), name='kitchen-display'),
    path('kitchen/assign/<int:item_id>/', AssignChefView.as_view(), name='assign-chef'),
    path('kitchen/my-queue/', ChefQueueView.as_view(), name='chef-queue'),
    path('kitchen/mark-cooked/<int:item_id>/', MarkDishCookedView.as_view(), name='mark-dish-cooked'),
    path('kitchen/approve-edit/<int:item_id>/', ApproveEditView.as_view(), name='approve-edit'),
    path('orders/<int:pk>/edit/', EditOrderView.as_view(), name='edit-order'),
    path('orders/<int:pk>/cancel/', CancelOrderView.as_view(), name='cancel-order'),
    path('kitchen/approve-cancel/<int:pk>/', ApproveCancelView.as_view(), name='approve-cancel'),
    path('orders/<int:pk>/request-bill/', RequestBillView.as_view(), name='request-bill'),
    path('bills/', BillListView.as_view(), name='bill-list'),
    path('bills/<int:pk>/mark-paid/', MarkBillPaidView.as_view(), name='mark-bill-paid'),
    path('admin/dashboard/', AdminDashboardView.as_view(), name='admin-dashboard'),
]
