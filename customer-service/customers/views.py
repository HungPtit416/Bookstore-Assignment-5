from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Customer
from .serializers import CustomerSerializer, CustomerLoginSerializer
import requests
import hashlib
from django.conf import settings

class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer

    def create(self, request, *args, **kwargs):
        """Register a new customer and automatically create a cart"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        customer = serializer.save()

        # Automatically create a cart for the new customer
        try:
            cart_service_url = f"{settings.CART_SERVICE_URL}/api/carts/"
            cart_data = {'customer_id': customer.id}
            response = requests.post(cart_service_url, json=cart_data, timeout=5)
            
            if response.status_code == 201:
                return Response({
                    'customer': serializer.data,
                    'message': 'Customer registered successfully and cart created',
                    'cart_created': True
                }, status=status.HTTP_201_CREATED)
            else:
                return Response({
                    'customer': serializer.data,
                    'message': 'Customer registered but cart creation failed',
                    'cart_created': False
                }, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({
                'customer': serializer.data,
                'message': f'Customer registered but cart service unavailable: {str(e)}',
                'cart_created': False
            }, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'])
    def login(self, request):
        """Customer login endpoint"""
        serializer = CustomerLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        
        # Hash password for comparison
        hashed_password = hashlib.sha256(password.encode()).hexdigest()
        
        try:
            customer = Customer.objects.get(email=email, password=hashed_password, is_active=True)
            return Response({
                'message': 'Login successful',
                'id': customer.id,
                'customer_id': customer.id,
                'email': customer.email,
                'first_name': customer.first_name,
                'last_name': customer.last_name,
                'phone': customer.phone,
                'address': customer.address
            }, status=status.HTTP_200_OK)
        except Customer.DoesNotExist:
            return Response({
                'error': 'Invalid credentials'
            }, status=status.HTTP_401_UNAUTHORIZED)
