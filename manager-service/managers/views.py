from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Manager
from .serializers import ManagerSerializer, ManagerLoginSerializer
import hashlib

class ManagerViewSet(viewsets.ModelViewSet):
    queryset = Manager.objects.all()
    serializer_class = ManagerSerializer

    @action(detail=False, methods=['post'])
    def login(self, request):
        serializer = ManagerLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        hashed_password = hashlib.sha256(password.encode()).hexdigest()

        try:
            manager = Manager.objects.get(email=email, password=hashed_password, is_active=True)
            return Response({
                'message': 'Login successful',
                'id': manager.id,
                'manager_id': manager.id,
                'email': manager.email,
                'first_name': manager.first_name,
                'last_name': manager.last_name,
                'department': manager.department
            }, status=status.HTTP_200_OK)
        except Manager.DoesNotExist:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
