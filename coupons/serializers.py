from rest_framework import serializers
from .models import Coupon


class CouponSerializer(serializers.ModelSerializer):
    is_valid_now = serializers.BooleanField(source='is_valid', read_only=True)

    class Meta:
        model = Coupon
        fields = '__all__'


class ValidateCouponSerializer(serializers.Serializer):
    code = serializers.CharField()
    order_total = serializers.DecimalField(max_digits=10, decimal_places=2)
