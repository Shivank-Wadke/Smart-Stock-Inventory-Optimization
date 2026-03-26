import sqlite3
from datetime import datetime

database = sqlite3.connect("inventory.db")
db_cursor = database.cursor()


db_cursor.execute("""
CREATE TABLE IF NOT EXISTS inventory_items (
    product_code INTEGER PRIMARY KEY,
    product_title TEXT,
    product_group TEXT,
    unit_price REAL,
    vendor_name TEXT,
    available_units INTEGER,
    minimum_units INTEGER
)
""")

db_cursor.execute("""
CREATE TABLE IF NOT EXISTS sales_records (
    transaction_id INTEGER PRIMARY KEY,
    product_code INTEGER,
    units_sold INTEGER,
    transaction_time TEXT,
    FOREIGN KEY(product_code) REFERENCES inventory_items(product_code)
)
""")

database.commit()

def register_item():
    item_code = int(input("Enter product code: "))
    item_title = input("Enter product name: ")
    item_category = input("Enter product category: ")
    item_price = float(input("Enter unit price: "))
    item_supplier = input("Enter supplier name: ")
    item_stock = int(input("Enter available quantity: "))
    item_minimum = int(input("Enter minimum stock level: "))

    try:
        db_cursor.execute("""
        INSERT INTO inventory_items
        (product_code, product_title, product_group, unit_price, vendor_name, available_units, minimum_units)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (item_code, item_title, item_category, item_price, item_supplier, item_stock, item_minimum))

        database.commit()
        print("Item successfully added to inventory.")

    except:
        print("Error: Product code already exists.")

def display_inventory():
    db_cursor.execute("SELECT * FROM inventory_items")
    records = db_cursor.fetchall()

    print("\n--- Current Inventory ---")
    for record in records:
        print(record)

def process_sale():
    try:
        selected_product = int(input("Enter product code: "))
        quantity_requested = int(input("Enter quantity to sell: "))

        database.execute("BEGIN")

        db_cursor.execute(
            "SELECT available_units FROM inventory_items WHERE product_code=?",
            (selected_product,)
        )

        product_data = db_cursor.fetchone()

        if product_data is None:
            print("Error: Product does not exist.")
            database.execute("ROLLBACK")
            return

        stock_available = product_data[0]

        if quantity_requested > stock_available:
            print("Error: Insufficient stock available.")
            database.execute("ROLLBACK")
            return

        updated_stock = stock_available - quantity_requested

        db_cursor.execute(
            "UPDATE inventory_items SET available_units=? WHERE product_code=?",
            (updated_stock, selected_product)
        )

        time_stamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        db_cursor.execute("""
        INSERT INTO sales_records (product_code, units_sold, transaction_time)
        VALUES (?, ?, ?)
        """, (selected_product, quantity_requested, time_stamp))

        database.commit()
        print("Transaction completed successfully.")

    except Exception as error:
        database.execute("ROLLBACK")
        print("Transaction cancelled due to error:", error)

def show_transactions():
    db_cursor.execute("""
    SELECT sales_records.transaction_id,
           inventory_items.product_title,
           sales_records.units_sold,
           sales_records.transaction_time
    FROM sales_records
    JOIN inventory_items
    ON sales_records.product_code = inventory_items.product_code
    """)

    transaction_list = db_cursor.fetchall()

    print("\n--- Transaction History ---")
    for transaction in transaction_list:
        print(transaction)

while True:
    print("\n====== RETAIL MANAGEMENT SYSTEM ======")
    print("1. Register New Product")
    print("2. Show Inventory")
    print("3. Record Sale")
    print("4. View Sales Transactions")
    print("5. Close Program")

    user_option = input("Choose an option: ")

    if user_option == "1":
        register_item()

    elif user_option == "2":
        display_inventory()

    elif user_option == "3":
        process_sale()

    elif user_option == "4":
        show_transactions()

    elif user_option == "5":
        break

    else:
        print("Please enter a valid option.")

database.close()