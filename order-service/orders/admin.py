from django.contrib import admin
from .models import Order, OrderItem

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'customer_id', 'total_amount', 'status', 'payment_method', 'shipping_method', 'created_at']
    list_filter = ['status', 'payment_method', 'shipping_method', 'created_at']
    search_fields = ['customer_id', 'id']

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ['id', 'order', 'book_id', 'quantity', 'price', 'subtotal']
    list_filter = ['order']
    search_fields = ['order__id', 'book_id']
