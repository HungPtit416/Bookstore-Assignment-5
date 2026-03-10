from rest_framework import serializers
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'book_id', 'quantity', 'price', 'subtotal']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'customer_id', 'total_amount', 'status', 'payment_method', 
                  'shipping_method', 'shipping_address', 'payment_id', 'shipment_id',
                  'items', 'created_at', 'updated_at']

class OrderCreateSerializer(serializers.Serializer):
    customer_id = serializers.IntegerField()
    shipping_address = serializers.CharField()
    payment_method = serializers.CharField()
    shipping_method = serializers.CharField()
