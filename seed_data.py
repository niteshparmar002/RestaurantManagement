"""
Seed script – populates every table with realistic sample data.
Run:  python manage.py shell < seed_data.py
"""
import os, django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from datetime import date, time, timedelta
from decimal import Decimal
from django.utils import timezone
from django.contrib.auth import get_user_model

User = get_user_model()
from menu.models import Category, MenuItem
from orders.models import Cart, CartItem, Order, OrderItem, Bill
from bookings.models import Table, Booking, HelpRequest
from gallery.models import GalleryImage
from reviews.models import Review, FeedbackQuestion, FeedbackResponse
from coupons.models import Coupon
from inventory.models import InventoryItem
from notifications.models import Notification

now = timezone.now()
today = date.today()
tomorrow = today + timedelta(days=1)
day_after = today + timedelta(days=2)

print("Seeding database...")

# ── Users ────────────────────────────────────────────────────────────
admin_user, _ = User.objects.get_or_create(
    username="admin",
    defaults={
        "email": "admin@savoria.com",
        "first_name": "Admin",
        "last_name": "User",
        "role": "admin",
        "phone": "+91 98765 00001",
        "address": "Savoria HQ, Connaught Place, New Delhi",
        "is_staff": True,
        "is_superuser": True,
    },
)
admin_user.set_password("admin123")
admin_user.save()

staff_user, _ = User.objects.get_or_create(
    username="chef_ravi",
    defaults={
        "email": "ravi@savoria.com",
        "first_name": "Ravi",
        "last_name": "Kumar",
        "role": "staff",
        "phone": "+91 98765 00002",
        "address": "Staff Quarters, New Delhi",
        "is_staff": True,
    },
)
staff_user.set_password("staff123")
staff_user.save()

customers = []
customer_data = [
    ("rahul_sharma", "rahul@gmail.com", "Rahul", "Sharma", "+91 99887 11001", "A-12, Vasant Kunj, New Delhi"),
    ("priya_patel", "priya@gmail.com", "Priya", "Patel", "+91 99887 11002", "B-45, Saket, New Delhi"),
    ("amit_singh", "amit@gmail.com", "Amit", "Singh", "+91 99887 11003", "C-78, Dwarka, New Delhi"),
    ("neha_gupta", "neha@gmail.com", "Neha", "Gupta", "+91 99887 11004", "D-23, Lajpat Nagar, New Delhi"),
    ("vikram_joshi", "vikram@gmail.com", "Vikram", "Joshi", "+91 99887 11005", "E-56, Hauz Khas, New Delhi"),
]
for uname, email, fn, ln, phone, addr in customer_data:
    u, _ = User.objects.get_or_create(
        username=uname,
        defaults={
            "email": email,
            "first_name": fn,
            "last_name": ln,
            "role": "customer",
            "phone": phone,
            "address": addr,
        },
    )
    u.set_password("pass1234")
    u.save()
    customers.append(u)

print(f"  Users: {User.objects.count()}")

# ── Categories ───────────────────────────────────────────────────────
cat_data = [
    ("Starters", "Appetizers and small bites to begin your meal"),
    ("Main Course", "Hearty dishes featuring the finest ingredients"),
    ("Biryani & Rice", "Aromatic rice dishes with rich spices"),
    ("Breads", "Freshly baked Indian breads from our tandoor"),
    ("Soups & Salads", "Light and refreshing options"),
    ("Desserts", "Sweet endings to your perfect meal"),
    ("Beverages", "Refreshing drinks and specialty beverages"),
    ("Chinese", "Indo-Chinese fusion favorites"),
]
categories = {}
for name, desc in cat_data:
    cat, _ = Category.objects.get_or_create(name=name, defaults={"description": desc})
    categories[name] = cat

print(f"  Categories: {Category.objects.count()}")

# ── Menu Items ───────────────────────────────────────────────────────
items_data = [
    # Starters
    ("Paneer Tikka", "Starters", 249, True, True, 15, "Marinated cottage cheese grilled in tandoor with bell peppers"),
    ("Chicken Seekh Kebab", "Starters", 299, False, True, 18, "Minced chicken kebabs with aromatic spices, served with mint chutney"),
    ("Crispy Corn", "Starters", 199, True, False, 10, "Golden fried corn kernels tossed with spices and herbs"),
    ("Fish Amritsari", "Starters", 349, False, True, 15, "Battered and fried fish fillets with Amritsari masala"),
    ("Hara Bhara Kebab", "Starters", 179, True, False, 12, "Spinach and green pea kebabs with cashew filling"),
    ("Tandoori Chicken", "Starters", 329, False, True, 20, "Half chicken marinated in yogurt and spices, cooked in tandoor"),

    # Main Course
    ("Butter Chicken", "Main Course", 349, False, True, 25, "Tender chicken in creamy tomato-butter gravy, a timeless classic"),
    ("Paneer Butter Masala", "Main Course", 299, True, True, 20, "Soft paneer cubes in rich buttery tomato gravy"),
    ("Dal Makhani", "Main Course", 249, True, True, 30, "Slow-cooked black lentils in creamy butter sauce"),
    ("Lamb Rogan Josh", "Main Course", 449, False, True, 35, "Kashmiri-style lamb curry with aromatic spices"),
    ("Palak Paneer", "Main Course", 269, True, False, 20, "Cottage cheese in smooth spinach gravy"),
    ("Chicken Tikka Masala", "Main Course", 369, False, True, 25, "Grilled chicken pieces in spiced tomato-cream sauce"),
    ("Chole Bhature", "Main Course", 199, True, False, 20, "Spiced chickpea curry served with fluffy fried bread"),
    ("Kadhai Paneer", "Main Course", 279, True, False, 18, "Paneer cooked with bell peppers in kadhai masala"),

    # Biryani & Rice
    ("Hyderabadi Chicken Biryani", "Biryani & Rice", 349, False, True, 30, "Layered basmati rice with spiced chicken, saffron, and fried onions"),
    ("Veg Biryani", "Biryani & Rice", 269, True, True, 25, "Fragrant basmati rice with mixed vegetables and whole spices"),
    ("Mutton Biryani", "Biryani & Rice", 449, False, True, 40, "Slow-cooked mutton with aromatic rice and secret spice blend"),
    ("Jeera Rice", "Biryani & Rice", 149, True, False, 15, "Basmati rice tempered with cumin seeds"),
    ("Egg Fried Rice", "Biryani & Rice", 199, False, False, 15, "Wok-tossed rice with scrambled eggs and vegetables"),

    # Breads
    ("Butter Naan", "Breads", 59, True, False, 8, "Soft leavened bread brushed with butter from our tandoor"),
    ("Garlic Naan", "Breads", 79, True, False, 8, "Naan topped with garlic and coriander"),
    ("Tandoori Roti", "Breads", 39, True, False, 6, "Whole wheat bread baked in tandoor"),
    ("Cheese Naan", "Breads", 99, True, False, 10, "Naan stuffed with melted cheese"),
    ("Lachha Paratha", "Breads", 69, True, False, 8, "Multi-layered flaky whole wheat bread"),

    # Soups & Salads
    ("Tomato Shorba", "Soups & Salads", 149, True, False, 10, "Spiced Indian tomato soup with cream"),
    ("Chicken Hot & Sour Soup", "Soups & Salads", 179, False, False, 12, "Tangy and spicy chicken soup"),
    ("Greek Salad", "Soups & Salads", 199, True, False, 8, "Fresh vegetables with feta cheese and olive oil dressing"),
    ("Caesar Salad", "Soups & Salads", 229, False, False, 10, "Romaine lettuce with grilled chicken and parmesan"),

    # Desserts
    ("Gulab Jamun", "Desserts", 129, True, True, 5, "Deep-fried milk dumplings soaked in rose-flavored sugar syrup"),
    ("Rasmalai", "Desserts", 149, True, True, 5, "Soft paneer discs in sweetened saffron milk"),
    ("Chocolate Lava Cake", "Desserts", 249, True, True, 15, "Warm chocolate cake with molten center, served with vanilla ice cream"),
    ("Kulfi Falooda", "Desserts", 179, True, False, 5, "Traditional Indian ice cream with vermicelli and rose syrup"),
    ("Mango Cheesecake", "Desserts", 229, True, False, 10, "Creamy cheesecake topped with fresh mango puree"),

    # Beverages
    ("Masala Chai", "Beverages", 49, True, False, 5, "Traditional Indian spiced tea with cardamom and ginger"),
    ("Mango Lassi", "Beverages", 99, True, True, 5, "Creamy yogurt smoothie blended with ripe Alphonso mangoes"),
    ("Fresh Lime Soda", "Beverages", 79, True, False, 3, "Freshly squeezed lime with soda, sweet or salty"),
    ("Cold Coffee", "Beverages", 129, True, False, 5, "Chilled coffee blended with ice cream and chocolate"),
    ("Virgin Mojito", "Beverages", 149, True, False, 5, "Refreshing mint and lime cooler with crushed ice"),
    ("Rose Sharbat", "Beverages", 89, True, False, 3, "Chilled rose-flavored drink with basil seeds"),

    # Chinese
    ("Veg Manchurian", "Chinese", 199, True, False, 15, "Vegetable dumplings in spicy Indo-Chinese sauce"),
    ("Chilli Chicken", "Chinese", 269, False, True, 18, "Crispy chicken tossed with peppers in chilli sauce"),
    ("Hakka Noodles", "Chinese", 189, True, False, 12, "Stir-fried noodles with mixed vegetables"),
    ("Chicken Fried Rice", "Chinese", 219, False, False, 15, "Wok-tossed rice with chicken, egg, and vegetables"),
    ("Paneer Chilli", "Chinese", 229, True, False, 15, "Crispy paneer cubes in spicy Indo-Chinese sauce"),
    ("Spring Rolls", "Chinese", 169, True, False, 12, "Crispy rolls stuffed with vegetables, served with sweet chilli sauce"),
]

menu_items = []
for name, cat_name, price, is_veg, is_feat, prep_time, desc in items_data:
    item, _ = MenuItem.objects.get_or_create(
        name=name,
        defaults={
            "category": categories[cat_name],
            "price": Decimal(str(price)),
            "is_vegetarian": is_veg,
            "is_featured": is_feat,
            "preparation_time": prep_time,
            "description": desc,
        },
    )
    menu_items.append(item)

print(f"  Menu Items: {MenuItem.objects.count()}")

# ── Tables ───────────────────────────────────────────────────────────
table_data = [
    (1, 2, "Indoor"), (2, 2, "Indoor"), (3, 4, "Indoor"),
    (4, 4, "Indoor"), (5, 4, "Outdoor"), (6, 6, "Indoor"),
    (7, 6, "Outdoor"), (8, 8, "Indoor"), (9, 8, "Terrace"),
    (10, 10, "Terrace"), (11, 12, "Indoor"), (12, 2, "Outdoor"),
]
tables = []
for num, cap, loc in table_data:
    t, _ = Table.objects.get_or_create(
        number=num, defaults={"capacity": cap, "location": loc}
    )
    tables.append(t)

print(f"  Tables: {Table.objects.count()}")

# ── Bookings ─────────────────────────────────────────────────────────
booking_data = [
    (customers[0], tables[2], tomorrow, time(19, 0), 2, 4, "confirmed", "Window seat preferred"),
    (customers[1], tables[5], tomorrow, time(20, 0), 2, 6, "confirmed", "Birthday celebration, need a cake"),
    (customers[2], tables[0], tomorrow, time(13, 0), 1, 2, "pending", ""),
    (customers[3], tables[8], day_after, time(19, 30), 3, 8, "pending", "Vegetarian menu preferred"),
    (customers[4], tables[4], day_after, time(12, 0), 2, 3, "confirmed", "Outdoor seating please"),
    (customers[0], tables[7], day_after, time(20, 0), 2, 7, "pending", "Anniversary dinner"),
]
for user, table, d, t, dur, guests, status, req in booking_data:
    Booking.objects.get_or_create(
        user=user, table=table, date=d, time=t,
        defaults={"duration": dur, "guests": guests, "status": status, "special_requests": req},
    )

print(f"  Bookings: {Booking.objects.count()}")

# ── Coupons ──────────────────────────────────────────────────────────
coupon_data = [
    ("WELCOME20", "percentage", 20, 200, 150, 500, 0, True),
    ("FLAT100", "fixed", 100, 500, None, 200, 12, True),
    ("SAVORIA50", "percentage", 50, 1000, 300, 100, 5, True),
    ("BIRYANI15", "percentage", 15, 300, 100, 300, 45, True),
    ("FESTIVE25", "percentage", 25, 400, 200, 1000, 0, True),
    ("EXPIRED10", "percentage", 10, 100, 50, 100, 100, False),
]
for code, dtype, value, min_order, max_disc, limit, used, active in coupon_data:
    Coupon.objects.get_or_create(
        code=code,
        defaults={
            "discount_type": dtype,
            "discount_value": Decimal(str(value)),
            "min_order_amount": Decimal(str(min_order)),
            "max_discount": Decimal(str(max_disc)) if max_disc else None,
            "usage_limit": limit,
            "used_count": used,
            "is_active": active,
            "valid_from": now - timedelta(days=30),
            "valid_until": now + timedelta(days=60) if active else now - timedelta(days=1),
        },
    )

print(f"  Coupons: {Coupon.objects.count()}")

# ── Gallery Images ───────────────────────────────────────────────────
gallery_data = [
    ("Signature Butter Chicken", "food", "Our award-winning butter chicken presentation"),
    ("Tandoor Station", "food", "Live tandoor cooking station"),
    ("Biryani Platter", "food", "Royal Hyderabadi biryani served in handi"),
    ("Dessert Spread", "food", "Chef's special dessert collection"),
    ("Mango Lassi Art", "food", "Freshly prepared mango lassi with garnish"),
    ("Main Dining Hall", "interior", "Elegant main dining area with ambient lighting"),
    ("Terrace Seating", "interior", "Beautiful open-air terrace with city views"),
    ("Private Dining Room", "interior", "Exclusive private dining for special occasions"),
    ("Bar Counter", "interior", "Modern bar area with premium beverages"),
    ("Kitchen View", "interior", "Our state-of-the-art open kitchen"),
    ("Live Music Night", "events", "Weekend live music performances"),
    ("Wine Tasting Event", "events", "Monthly wine and food pairing evenings"),
    ("Cooking Workshop", "events", "Interactive cooking class with our head chef"),
    ("New Year Celebration", "events", "Grand New Year's Eve gala dinner"),
    ("Chef Ravi in Action", "staff", "Head Chef Ravi preparing his signature dish"),
    ("Our Service Team", "staff", "Dedicated team ready to serve you"),
]
for title, cat, desc in gallery_data:
    GalleryImage.objects.get_or_create(
        title=title, defaults={"category": cat, "description": desc}
    )

print(f"  Gallery Images: {GalleryImage.objects.count()}")

# ── Reviews ──────────────────────────────────────────────────────────
review_data = [
    (customers[0], 5, "Absolutely fantastic! The butter chicken here is the best I've ever had. The ambience is perfect for a family dinner.", True),
    (customers[1], 4, "Great food and wonderful service. The biryani was aromatic and flavorful. Only wish the portions were a bit larger.", True),
    (customers[2], 5, "Celebrated my anniversary here and it was magical! The private dining room was beautifully set up. Chef Ravi outdid himself.", True),
    (customers[3], 4, "Loved the vegetarian options. Paneer Butter Masala and Dal Makhani were outstanding. Will definitely come back!", True),
    (customers[4], 3, "Food was good but service was a bit slow during peak hours. The desserts made up for it though - Gulab Jamun was divine!", True),
    (customers[0], 5, "Second visit and it was even better! Tried the Chinese section this time. Chilli Chicken was phenomenal.", True),
    (customers[1], 5, "The new terrace seating is gorgeous! Perfect for a date night. The Virgin Mojito is a must-try.", True),
    (customers[2], 4, "Ordered delivery and the food arrived hot and well-packed. Great that they maintain quality even for takeaway.", False),
    (customers[3], 5, "Best restaurant in Delhi, hands down! Every dish we tried was a masterpiece.", False),
]
for user, rating, comment, approved in review_data:
    Review.objects.get_or_create(
        user=user,
        comment=comment,
        defaults={"rating": rating, "is_approved": approved},
    )

print(f"  Reviews: {Review.objects.count()}")

# ── Inventory ────────────────────────────────────────────────────────
inv_data = [
    ("Basmati Rice", 50, "kg", 10, 85, "Sunrise Agro"),
    ("Chicken Breast", 30, "kg", 8, 280, "Fresh Farms"),
    ("Paneer", 20, "kg", 5, 320, "Amul Dairy"),
    ("Onions", 40, "kg", 10, 30, "Local Market"),
    ("Tomatoes", 35, "kg", 10, 40, "Local Market"),
    ("Cooking Oil", 25, "liters", 5, 150, "Fortune"),
    ("Butter", 15, "kg", 3, 450, "Amul Dairy"),
    ("Cream", 10, "liters", 3, 280, "Amul Dairy"),
    ("All-Purpose Flour", 30, "kg", 8, 45, "Ashirvaad"),
    ("Whole Wheat Flour", 25, "kg", 8, 40, "Ashirvaad"),
    ("Sugar", 20, "kg", 5, 42, "Local Market"),
    ("Milk", 40, "liters", 10, 56, "Mother Dairy"),
    ("Yogurt", 15, "kg", 5, 70, "Amul Dairy"),
    ("Garam Masala", 5, "kg", 1, 600, "MDH Spices"),
    ("Turmeric Powder", 3, "kg", 1, 250, "MDH Spices"),
    ("Red Chilli Powder", 4, "kg", 1, 350, "MDH Spices"),
    ("Cumin Seeds", 3, "kg", 1, 400, "MDH Spices"),
    ("Garlic", 10, "kg", 3, 120, "Local Market"),
    ("Ginger", 8, "kg", 2, 150, "Local Market"),
    ("Green Chillies", 5, "kg", 2, 80, "Local Market"),
    ("Coriander Leaves", 4, "kg", 2, 60, "Local Market"),
    ("Lemon", 10, "kg", 3, 70, "Local Market"),
    ("Saffron", 0.2, "kg", 0.05, 125000, "Kashmir Traders"),
    ("Cashew Nuts", 5, "kg", 1, 950, "Dry Fruit Hub"),
    ("Cheese (Mozzarella)", 8, "kg", 2, 520, "Amul Dairy"),
    ("Coffee Beans", 3, "kg", 1, 800, "Blue Tokai"),
    ("Tea Leaves", 5, "kg", 1, 400, "Tata Tea"),
    ("Noodles (Hakka)", 15, "kg", 5, 90, "Ching's"),
    ("Soy Sauce", 5, "liters", 1, 150, "Ching's"),
    ("Lamb/Mutton", 15, "kg", 5, 650, "Fresh Farms"),
]
for name, qty, unit, threshold, cost, supplier in inv_data:
    InventoryItem.objects.get_or_create(
        name=name,
        defaults={
            "quantity": Decimal(str(qty)),
            "unit": unit,
            "low_stock_threshold": Decimal(str(threshold)),
            "cost_per_unit": Decimal(str(cost)),
            "supplier": supplier,
            "last_restocked": now - timedelta(days=3),
        },
    )

print(f"  Inventory Items: {InventoryItem.objects.count()}")

# ── Orders (with OrderItems) ────────────────────────────────────────
# Create a few realistic past orders

def create_order(user, items_list, status, payment, days_ago, coupon_obj=None):
    """items_list = [(menu_item, qty), ...]"""
    subtotal = sum(mi.price * qty for mi, qty in items_list)
    discount = Decimal("0")
    if coupon_obj:
        discount = coupon_obj.calculate_discount(subtotal)
    total = subtotal - discount

    order = Order.objects.create(
        user=user,
        status=status,
        payment_method=payment,
        delivery_address=user.address,
        phone=user.phone,
        subtotal=subtotal,
        discount=discount,
        total=total,
        coupon=coupon_obj,
        notes="",
    )
    # Backdate
    Order.objects.filter(pk=order.pk).update(created_at=now - timedelta(days=days_ago))

    for mi, qty in items_list:
        OrderItem.objects.create(order=order, menu_item=mi, quantity=qty, price=mi.price)

    return order

# Map item names for quick lookup
mi = {item.name: item for item in menu_items}
welcome_coupon = Coupon.objects.get(code="WELCOME20")

create_order(customers[0], [
    (mi["Butter Chicken"], 1), (mi["Butter Naan"], 3),
    (mi["Jeera Rice"], 1), (mi["Mango Lassi"], 2),
], "delivered", "online", 7, welcome_coupon)

create_order(customers[1], [
    (mi["Hyderabadi Chicken Biryani"], 2), (mi["Raita" if "Raita" in mi else "Mango Lassi"], 2),
    (mi["Gulab Jamun"], 2),
], "delivered", "cod", 5)

create_order(customers[2], [
    (mi["Paneer Butter Masala"], 1), (mi["Dal Makhani"], 1),
    (mi["Garlic Naan"], 4), (mi["Masala Chai"], 2),
], "delivered", "card", 3)

create_order(customers[3], [
    (mi["Veg Biryani"], 2), (mi["Paneer Tikka"], 1),
    (mi["Crispy Corn"], 1), (mi["Rose Sharbat"], 3),
], "delivered", "online", 2)

create_order(customers[4], [
    (mi["Lamb Rogan Josh"], 1), (mi["Mutton Biryani"], 1),
    (mi["Tandoori Roti"], 4), (mi["Cold Coffee"], 2),
], "preparing", "online", 0)

create_order(customers[0], [
    (mi["Chilli Chicken"], 1), (mi["Hakka Noodles"], 1),
    (mi["Spring Rolls"], 1), (mi["Virgin Mojito"], 2),
], "confirmed", "cod", 0)

create_order(customers[1], [
    (mi["Paneer Chilli"], 1), (mi["Veg Manchurian"], 1),
    (mi["Chicken Fried Rice"], 1), (mi["Fresh Lime Soda"], 3),
], "pending", "online", 0)

create_order(customers[3], [
    (mi["Chocolate Lava Cake"], 2), (mi["Mango Cheesecake"], 1),
    (mi["Kulfi Falooda"], 2), (mi["Masala Chai"], 2),
], "pending", "card", 0)

print(f"  Orders: {Order.objects.count()}")
print(f"  Order Items: {OrderItem.objects.count()}")

# ── Carts (give a couple of users active carts) ─────────────────────
cart1, _ = Cart.objects.get_or_create(user=customers[2])
CartItem.objects.get_or_create(cart=cart1, menu_item=mi["Chicken Tikka Masala"], defaults={"quantity": 1})
CartItem.objects.get_or_create(cart=cart1, menu_item=mi["Garlic Naan"], defaults={"quantity": 2})
CartItem.objects.get_or_create(cart=cart1, menu_item=mi["Cold Coffee"], defaults={"quantity": 1})

cart2, _ = Cart.objects.get_or_create(user=customers[4])
CartItem.objects.get_or_create(cart=cart2, menu_item=mi["Chole Bhature"], defaults={"quantity": 2})
CartItem.objects.get_or_create(cart=cart2, menu_item=mi["Mango Lassi"], defaults={"quantity": 2})

print(f"  Carts: {Cart.objects.count()}")
print(f"  Cart Items: {CartItem.objects.count()}")

# ── Staff Members (New Roles) ──────────────────────────────────────
head_chef, _ = User.objects.get_or_create(
    username="chef_arjun",
    defaults={
        "email": "arjun@savoria.com",
        "first_name": "Arjun",
        "last_name": "Mehta",
        "role": "head_chef",
        "phone": "+91 98765 00010",
        "address": "Staff Quarters, New Delhi",
        "specialty": "Main Course",
        "is_staff": True,
    },
)
head_chef.set_password("chef123")
head_chef.save()

chef_sita, _ = User.objects.get_or_create(
    username="chef_sita",
    defaults={
        "email": "sita@savoria.com",
        "first_name": "Sita",
        "last_name": "Devi",
        "role": "chef",
        "phone": "+91 98765 00011",
        "address": "Staff Quarters, New Delhi",
        "specialty": "Starters",
        "is_staff": True,
    },
)
chef_sita.set_password("chef123")
chef_sita.save()

chef_mohan, _ = User.objects.get_or_create(
    username="chef_mohan",
    defaults={
        "email": "mohan@savoria.com",
        "first_name": "Mohan",
        "last_name": "Lal",
        "role": "chef",
        "phone": "+91 98765 00012",
        "address": "Staff Quarters, New Delhi",
        "specialty": "Biryani & Rice",
        "is_staff": True,
    },
)
chef_mohan.set_password("chef123")
chef_mohan.save()

chef_preet, _ = User.objects.get_or_create(
    username="chef_preet",
    defaults={
        "email": "preet@savoria.com",
        "first_name": "Preet",
        "last_name": "Kaur",
        "role": "chef",
        "phone": "+91 98765 00013",
        "address": "Staff Quarters, New Delhi",
        "specialty": "Desserts",
        "is_staff": True,
    },
)
chef_preet.set_password("chef123")
chef_preet.save()

chef_chinese, _ = User.objects.get_or_create(
    username="chef_wang",
    defaults={
        "email": "wang@savoria.com",
        "first_name": "Wang",
        "last_name": "Li",
        "role": "chef",
        "phone": "+91 98765 00014",
        "address": "Staff Quarters, New Delhi",
        "specialty": "Chinese",
        "is_staff": True,
    },
)
chef_chinese.set_password("chef123")
chef_chinese.save()

hall_mgr, _ = User.objects.get_or_create(
    username="manager_deepak",
    defaults={
        "email": "deepak@savoria.com",
        "first_name": "Deepak",
        "last_name": "Verma",
        "role": "hall_manager",
        "phone": "+91 98765 00020",
        "address": "Staff Quarters, New Delhi",
        "is_staff": True,
    },
)
hall_mgr.set_password("manager123")
hall_mgr.save()

hall_mgr2, _ = User.objects.get_or_create(
    username="manager_anita",
    defaults={
        "email": "anita@savoria.com",
        "first_name": "Anita",
        "last_name": "Sharma",
        "role": "hall_manager",
        "phone": "+91 98765 00021",
        "address": "Staff Quarters, New Delhi",
        "is_staff": True,
    },
)
hall_mgr2.set_password("manager123")
hall_mgr2.save()

# Update old staff user role
staff_user.role = "staff"
staff_user.save()

print(f"  Staff Members: {User.objects.exclude(role='customer').count()}")

# ── Assign chefs to existing order items ────────────────────────────
chefs_map = {
    "Starters": chef_sita,
    "Main Course": head_chef,
    "Biryani & Rice": chef_mohan,
    "Breads": head_chef,
    "Soups & Salads": chef_sita,
    "Desserts": chef_preet,
    "Beverages": chef_sita,
    "Chinese": chef_chinese,
}

for oi in OrderItem.objects.select_related("menu_item__category", "order").all():
    cat_name = oi.menu_item.category.name if oi.menu_item.category else ""
    assigned = chefs_map.get(cat_name)
    if assigned and oi.order.status in ("preparing", "confirmed", "pending"):
        oi.assigned_chef = assigned
        if oi.order.status == "preparing":
            oi.dish_status = "cooking"
        OrderItem.objects.filter(pk=oi.pk).update(
            assigned_chef=assigned,
            dish_status=oi.dish_status,
        )

# Mark delivered order items as served
OrderItem.objects.filter(order__status="delivered").update(dish_status="served")

print(f"  Order items with assigned chefs: {OrderItem.objects.exclude(assigned_chef=None).count()}")

# ── Assign tables to some orders ────────────────────────────────────
active_orders = Order.objects.filter(status__in=["pending", "confirmed", "preparing"])
for i, order in enumerate(active_orders):
    if i < len(tables):
        order.table = tables[i]
        order.save()

print(f"  Orders with tables: {Order.objects.exclude(table=None).count()}")

# ── Bills ───────────────────────────────────────────────────────────
delivered_orders = Order.objects.filter(status="delivered")
for order in delivered_orders[:3]:
    Bill.objects.get_or_create(
        order=order,
        defaults={
            "subtotal": order.subtotal,
            "discount": order.discount,
            "tax": Decimal("0"),
            "total": order.total,
            "payment_status": "paid",
            "paid_at": order.created_at,
        },
    )

# Create one pending bill
preparing_order = Order.objects.filter(status="preparing").first()
if preparing_order:
    Bill.objects.get_or_create(
        order=preparing_order,
        defaults={
            "subtotal": preparing_order.subtotal,
            "discount": preparing_order.discount,
            "tax": Decimal("0"),
            "total": preparing_order.total,
            "payment_status": "pending",
        },
    )

print(f"  Bills: {Bill.objects.count()}")

# ── Help Requests ───────────────────────────────────────────────────
HelpRequest.objects.get_or_create(
    user=customers[0], table=tables[2], help_type="manage_order",
    defaults={"status": "pending"},
)
HelpRequest.objects.get_or_create(
    user=customers[1], table=tables[5], help_type="general_help",
    defaults={"status": "pending"},
)
HelpRequest.objects.get_or_create(
    user=customers[4], table=tables[4], help_type="manage_order",
    defaults={"status": "acknowledged"},
)

print(f"  Help Requests: {HelpRequest.objects.count()}")

# ── Feedback Questions ──────────────────────────────────────────────
feedback_questions = [
    "How was the quality of food?",
    "How was the speed of service?",
    "How was the cleanliness of the restaurant?",
    "How was the behavior of the staff?",
    "How was the overall dining experience?",
    "Was the food served at the right temperature?",
    "Would you recommend Savoria to your friends?",
]
for i, q in enumerate(feedback_questions):
    FeedbackQuestion.objects.get_or_create(question=q, defaults={"order": i, "is_active": True})

print(f"  Feedback Questions: {FeedbackQuestion.objects.count()}")

# ── Feedback Responses ──────────────────────────────────────────────
fqs = list(FeedbackQuestion.objects.all())
delivered = list(Order.objects.filter(status="delivered"))
if fqs and delivered:
    for fq in fqs[:5]:
        FeedbackResponse.objects.get_or_create(
            user=customers[0], order=delivered[0], question=fq,
            defaults={"answer": "satisfactory"},
        )
    for fq in fqs[:5]:
        FeedbackResponse.objects.get_or_create(
            user=customers[1], order=delivered[1] if len(delivered) > 1 else delivered[0], question=fq,
            defaults={"answer": "satisfactory" if fq.order < 3 else "unsatisfactory"},
        )

print(f"  Feedback Responses: {FeedbackResponse.objects.count()}")

# ── Notifications ───────────────────────────────────────────────────
Notification.objects.get_or_create(
    notification_type="order_ready",
    title="Order Ready for Serving",
    message="Order #1 (Table 3) is ready for serving.",
    target_role="hall_manager",
    defaults={"is_read": False},
)
Notification.objects.get_or_create(
    notification_type="help_request",
    title="Help Request - Table 3",
    message="Table 3 is requesting a waiter to manage order.",
    target_role="hall_manager",
    defaults={"is_read": False},
)
Notification.objects.get_or_create(
    notification_type="help_request",
    title="Help Request - Table 6",
    message="Table 6 is requesting a waiter for general help.",
    target_role="hall_manager",
    defaults={"is_read": False},
)
Notification.objects.get_or_create(
    notification_type="bill_request",
    title="Bill Requested",
    message="Order #5 (Table 5): Customer has requested the bill. Total: Rs.1156",
    target_role="hall_manager",
    defaults={"is_read": False},
)
Notification.objects.get_or_create(
    notification_type="cancel_request",
    title="Order Cancellation Request",
    message="Order #7: Customer has requested to cancel the entire order.",
    target_role="head_chef",
    defaults={"is_read": False},
)
Notification.objects.get_or_create(
    notification_type="order_placed",
    title="New Order Placed",
    message="Order #8 has been placed by Neha Gupta. 4 items, Total: Rs.835",
    target_role="head_chef",
    defaults={"is_read": False},
)

print(f"  Notifications: {Notification.objects.count()}")

print("\n✅ Database seeded successfully!")
print(f"""
═══════════════════════════════════════════════════
  LOGIN CREDENTIALS
═══════════════════════════════════════════════════

  ADMIN
    admin / admin123

  HEAD CHEF
    chef_arjun / chef123

  CHEFS
    chef_sita / chef123      (Specialty: Starters)
    chef_mohan / chef123     (Specialty: Biryani & Rice)
    chef_preet / chef123     (Specialty: Desserts)
    chef_wang / chef123      (Specialty: Chinese)

  HALL MANAGERS
    manager_deepak / manager123
    manager_anita / manager123

  STAFF
    chef_ravi / staff123

  CUSTOMERS
    rahul_sharma / pass1234
    priya_patel / pass1234
    amit_singh / pass1234
    neha_gupta / pass1234
    vikram_joshi / pass1234

  COUPON CODES
    WELCOME20, FLAT100, SAVORIA50, BIRYANI15, FESTIVE25

═══════════════════════════════════════════════════
  PAGES BY ROLE
═══════════════════════════════════════════════════

  Admin:        /admin-dashboard, /staff-management, /kitchen, /hall-manager
  Head Chef:    /kitchen (assign chefs, mark cooked, approve edits)
  Chef:         /kitchen (my queue tab)
  Hall Manager: /hall-manager (bills, help requests, notifications)
  Customer:     /orders (cancel, edit, request bill, feedback)

═══════════════════════════════════════════════════
""")
