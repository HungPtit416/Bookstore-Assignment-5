from django.contrib import admin
from .models import Book

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'author', 'isbn', 'price', 'stock_quantity', 'is_available', 'created_at']
    list_filter = ['is_available', 'category', 'language', 'created_at']
    search_fields = ['title', 'author', 'isbn']
