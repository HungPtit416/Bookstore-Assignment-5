from django.contrib import admin
from .models import Shipment

@admin.register(Shipment)
class ShipmentAdmin(admin.ModelAdmin):
    list_display = ['id', 'order_id', 'customer_id', 'shipping_method', 'status', 
                    'tracking_number', 'estimated_delivery', 'created_at']
    list_filter = ['status', 'shipping_method', 'created_at']
    search_fields = ['order_id', 'customer_id', 'tracking_number']
