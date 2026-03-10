from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Staff
from .serializers import StaffSerializer, StaffLoginSerializer
import hashlib

class StaffViewSet(viewsets.ModelViewSet):
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer

    @action(detail=False, methods=['post'])
    def login(self, request):
        """Staff login endpoint"""
        serializer = StaffLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        
        # Hash password for comparison
        hashed_password = hashlib.sha256(password.encode()).hexdigest()
        
        try:
            staff = Staff.objects.get(email=email, password=hashed_password, is_active=True)
            return Response({
                'message': 'Login successful',
                'id': staff.id,
                'staff_id': staff.id,
                'email': staff.email,
                'first_name': staff.first_name,
                'last_name': staff.last_name,
                'role': staff.role
            }, status=status.HTTP_200_OK)
        except Staff.DoesNotExist:
            return Response({
                'error': 'Invalid credentials'
            }, status=status.HTTP_401_UNAUTHORIZED)
