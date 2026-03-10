from rest_framework import serializers
from .models import Shipment

class ShipmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Shipment
        fields = ['id', 'order_id', 'customer_id', 'shipping_address', 'shipping_method', 
                  'status', 'tracking_number', 'carrier', 'estimated_delivery', 
                  'actual_delivery', 'created_at', 'updated_at']

class ShipmentCreateSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    customer_id = serializers.IntegerField()
    shipping_address = serializers.CharField()
    shipping_method = serializers.CharField()

class ShipmentUpdateSerializer(serializers.Serializer):
    status = serializers.CharField(required=False)
    tracking_number = serializers.CharField(required=False)
    carrier = serializers.CharField(required=False)
