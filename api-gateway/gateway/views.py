from django.views import View
from django.http import JsonResponse, HttpResponse
import requests
from django.conf import settings

class ProxyView(View):
    """
    Generic proxy view to forward requests to appropriate microservices
    """
    
    service_routes = {
        'customers': settings.CUSTOMER_SERVICE_URL,
        'staff': settings.STAFF_SERVICE_URL,
        'managers': settings.MANAGER_SERVICE_URL,
        'books': settings.BOOK_SERVICE_URL,
        'catalog': settings.CATALOG_SERVICE_URL,
        'carts': settings.CART_SERVICE_URL,
        'orders': settings.ORDER_SERVICE_URL,
        'payments': settings.PAY_SERVICE_URL,
        'shipments': settings.SHIP_SERVICE_URL,
        'ratings': settings.RATING_SERVICE_URL,
        'recommendations': settings.RECOMMENDER_SERVICE_URL,
    }
    
    def dispatch(self, request, *args, **kwargs):
        """Route requests to appropriate microservice"""
        service = kwargs.get('service')
        path = kwargs.get('path', '')
        
        if service not in self.service_routes:
            return JsonResponse({
                'error': f'Service {service} not found'
            }, status=404)
        
        service_url = self.service_routes[service]
        target_url = f"{service_url}/api/{service}/{path}"
        
        try:
            # Forward the request to the microservice
            if request.method == 'GET':
                response = requests.get(
                    target_url,
                    params=request.GET,
                    headers=self._get_headers(request),
                    timeout=10
                )
            elif request.method == 'POST':
                response = requests.post(
                    target_url,
                    json=self._get_body(request),
                    headers=self._get_headers(request),
                    timeout=10
                )
            elif request.method == 'PUT':
                response = requests.put(
                    target_url,
                    json=self._get_body(request),
                    headers=self._get_headers(request),
                    timeout=10
                )
            elif request.method == 'PATCH':
                response = requests.patch(
                    target_url,
                    json=self._get_body(request),
                    headers=self._get_headers(request),
                    timeout=10
                )
            elif request.method == 'DELETE':
                response = requests.delete(
                    target_url,
                    headers=self._get_headers(request),
                    timeout=10
                )
            else:
                return JsonResponse({
                    'error': 'Method not allowed'
                }, status=405)
            
            # Return the response from microservice
            return HttpResponse(
                response.content,
                status=response.status_code,
                content_type=response.headers.get('content-type', 'application/json')
            )
            
        except requests.exceptions.Timeout:
            return JsonResponse({
                'error': f'{service} service timeout'
            }, status=504)
        except requests.exceptions.ConnectionError:
            return JsonResponse({
                'error': f'{service} service unavailable'
            }, status=503)
        except Exception as e:
            return JsonResponse({
                'error': f'Gateway error: {str(e)}'
            }, status=500)
    
    def _get_headers(self, request):
        """Extract relevant headers from request"""
        headers = {}
        if 'Authorization' in request.headers:
            headers['Authorization'] = request.headers['Authorization']
        headers['Content-Type'] = 'application/json'
        return headers
    
    def _get_body(self, request):
        """Extract body from request"""
        try:
            import json
            return json.loads(request.body.decode('utf-8'))
        except:
            return {}

class HealthCheckView(View):
    """Health check endpoint"""
    
    def get(self, request):
        return JsonResponse({
            'status': 'healthy',
            'service': 'api-gateway',
            'version': '1.0.0'
        })
