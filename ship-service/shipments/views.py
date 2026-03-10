from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Shipment
from .serializers import ShipmentSerializer, ShipmentCreateSerializer, ShipmentUpdateSerializer
import uuid
from datetime import timedelta
from django.utils import timezone

class ShipmentViewSet(viewsets.ModelViewSet):
    queryset = Shipment.objects.all()
    serializer_class = ShipmentSerializer

    def create(self, request, *args, **kwargs):
        """Create a shipment"""
        serializer = ShipmentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        order_id = serializer.validated_data['order_id']
        customer_id = serializer.validated_data['customer_id']
        shipping_address = serializer.validated_data['shipping_address']
        shipping_method = serializer.validated_data['shipping_method']
        
        # Calculate estimated delivery based on shipping method
        days_to_deliver = {
            'standard': 7,
            'express': 3,
            'overnight': 1,
            'international': 14
        }
        
        days = days_to_deliver.get(shipping_method, 7)
        estimated_delivery = (timezone.now() + timedelta(days=days)).date()
        
        # Create shipment record
        shipment = Shipment.objects.create(
            order_id=order_id,
            customer_id=customer_id,
            shipping_address=shipping_address,
            shipping_method=shipping_method,
            status='preparing',
            tracking_number=f"TRK{uuid.uuid4().hex[:12].upper()}",
            carrier='Standard Carrier',
            estimated_delivery=estimated_delivery
        )
        
        return Response(
            ShipmentSerializer(shipment).data,
            status=status.HTTP_201_CREATED
        )

    def update(self, request, *args, **kwargs):
        """Update shipment status"""
        shipment = self.get_object()
        serializer = ShipmentUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        if 'status' in serializer.validated_data:
            shipment.status = serializer.validated_data['status']
            
            # If delivered, set actual delivery date
            if shipment.status == 'delivered':
                shipment.actual_delivery = timezone.now().date()
        
        if 'tracking_number' in serializer.validated_data:
            shipment.tracking_number = serializer.validated_data['tracking_number']
        
        if 'carrier' in serializer.validated_data:
            shipment.carrier = serializer.validated_data['carrier']
        
        shipment.save()
        
        return Response(
            ShipmentSerializer(shipment).data,
            status=status.HTTP_200_OK
        )
