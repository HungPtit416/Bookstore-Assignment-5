from rest_framework import serializers
from .models import Rating

class RatingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rating
        fields = ['id', 'book_id', 'customer_id', 'rating', 'comment', 'created_at', 'updated_at']

class RatingCreateSerializer(serializers.Serializer):
    book_id = serializers.IntegerField()
    customer_id = serializers.IntegerField()
    rating = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(required=False, allow_blank=True)
