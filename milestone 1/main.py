import sqlite3

database_connection = sqlite3.connect("smartstock.db")
db_cursor = database_connection.cursor()

db_cursor.execute("""
CREATE TABLE IF NOT EXISTS inventory_items (
    product_id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name TEXT,
    product_category TEXT,
    product_price REAL,
    product_supplier TEXT,
    available_stock INTEGER,
    minimum_stock INTEGER
)
""")

database_connection.commit()


def insert_item():
    try:
        item_name = input("Enter Product Name: ")
        item_category = input("Enter Product Category: ")
        item_price = float(input("Enter Product Price: "))
        item_supplier = input("Enter Supplier Name: ")
        quantity_available = int(input("Enter Available Stock: "))
        reorder_threshold = int(input("Enter Minimum Stock Level: "))

        db_cursor.execute("""
        INSERT INTO inventory_items 
        (product_name, product_category, product_price, product_supplier, available_stock, minimum_stock)
        VALUES (?, ?, ?, ?, ?, ?)
        """, (item_name, item_category, item_price, item_supplier, quantity_available, reorder_threshold))

        database_connection.commit()

        print("\nItem successfully added to inventory!\n")

    except ValueError:
        print("\nInvalid input! Please enter correct data types.\n")

def display_items():
    db_cursor.execute("SELECT * FROM inventory_items")
    all_records = db_cursor.fetchall()

    print("\n=========== CURRENT INVENTORY ===========")

    if not all_records:
        print("No products found in inventory.\n")
        return

    for record in all_records:
        print(f"""
ID: {record[0]}
Name: {record[1]}
Category: {record[2]}
Price: ₹{record[3]}
Supplier: {record[4]}
Stock Available: {record[5]}
Reorder Level: {record[6]}
-----------------------------------------
""")
        

def modify_stock():
    try:
        item_id = int(input("Enter Product ID to update: "))
        updated_quantity = int(input("Enter Updated Stock Quantity: "))

        db_cursor.execute("UPDATE inventory_items SET available_stock=? WHERE product_id=?",
                          (updated_quantity, item_id))

        database_connection.commit()

        if db_cursor.rowcount == 0:
            print("\nNo product found with that ID.\n")
        else:
            print("\nStock updated successfully!\n")

    except ValueError:
        print("\nPlease enter valid numeric values.\n")

def remove_item():
    try:
        item_id = int(input("Enter Product ID to remove: "))

        db_cursor.execute("DELETE FROM inventory_items WHERE product_id=?", (item_id,))
        database_connection.commit()

        if db_cursor.rowcount == 0:
            print("\nNo matching product found.\n")
        else:
            print("\nProduct removed from inventory.\n")

    except ValueError:
        print("\nInvalid ID format.\n")

def main_menu():
    while True:
        print("""
==================================
        SMARTSTOCK MANAGER
==================================
1 ➜ Add New Product
2 ➜ View Inventory
3 ➜ Update Stock
4 ➜ Delete Product
5 ➜ Exit System
==================================
""")

        user_choice = input("Select an option (1-5): ")

        if user_choice == "1":
            insert_item()
        elif user_choice == "2":
            display_items()
        elif user_choice == "3":
            modify_stock()
        elif user_choice == "4":
            remove_item()
        elif user_choice == "5":
            print("\nExiting SmartStock Manager... Goodbye!\n")
            break
        else:
            print("\nInvalid selection! Please choose between 1 and 5.\n")

main_menu()

database_connection.close()