from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Payment
from .serializers import PaymentSerializer, PaymentCreateSerializer
import uuid

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer

    def create(self, request, *args, **kwargs):
        """Process a payment"""
        serializer = PaymentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        order_id = serializer.validated_data['order_id']
        customer_id = serializer.validated_data['customer_id']
        amount = serializer.validated_data['amount']
        payment_method = serializer.validated_data['payment_method']
        
        # Create payment record
        payment = Payment.objects.create(
            order_id=order_id,
            customer_id=customer_id,
            amount=amount,
            payment_method=payment_method,
            status='processing',
            transaction_id=str(uuid.uuid4())  # Generate fake transaction ID
        )
        
        # Simulate payment processing
        # In real scenario, this would integrate with payment gateway
        payment.status = 'completed'
        payment.save()
        
        return Response(
            PaymentSerializer(payment).data,
            status=status.HTTP_201_CREATED
        )
