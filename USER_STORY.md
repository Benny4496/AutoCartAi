# React Shopping Cart — Application User Stories

## Product Summary

The React Shopping Cart application allows customers to browse products, filter and sort the product catalog, select available sizes and quantities, add products to a persistent shopping cart, update the cart, and place an order using an address form.

## Epic

Ecommerce Shopping Experience

## Application Modules

- Header and navigation
- Product catalog / shelf
- Product filtering
- Product sorting
- Product details
- Floating shopping cart
- Cart quantity and stock management
- Address entry
- Order success
- Login
- Persistent browser storage

---

## US-APP-001: Browse Product Catalog

### User Story

**As a** customer,  
**I want** to view the available products,  
**So that** I can browse the store and choose items to purchase.

### Purpose

Provide a responsive product catalog containing product names, images, prices, sizes, shipping status, and available quantity.

### Acceptance Criteria

- **AC-01:** When the application loads, the system retrieves products from the configured products API.
- **AC-02:** The product list displays product images, titles, prices, available sizes, and free-shipping information.
- **AC-03:** Product prices are formatted using the selected application currency format.
- **AC-04:** The loading indicator is displayed while products are being retrieved.
- **AC-05:** Products are displayed in a responsive layout across desktop, tablet, and mobile screens.
- **AC-06:** If product loading fails, the system must not crash and must display an empty or recoverable product state.
- **AC-07:** Product stock defaults to five units when no saved stock value exists.

---

## US-APP-002: Filter Products by Size

### User Story

**As a** customer,  
**I want** to filter products by available size,  
**So that** I can quickly find clothing that matches my needs.

### Acceptance Criteria

- **AC-01:** The application displays available size options: XS, S, M, ML, L, XL, and XXL.
- **AC-02:** The customer can select one or more size filters.
- **AC-03:** Selecting a size displays only products that contain that size in `availableSizes`.
- **AC-04:** Selecting multiple sizes displays products matching any selected size.
- **AC-05:** Removing a selected size removes that filter from the product query.
- **AC-06:** If no size is selected, all products are displayed.
- **AC-07:** The product count updates to reflect the filtered result set.

---

## US-APP-003: Sort Products

### User Story

**As a** customer,  
**I want** to sort products by price,  
**So that** I can compare products based on my budget.

### Acceptance Criteria

- **AC-01:** The customer can select a sorting option from the product header.
- **AC-02:** The customer can sort products from lowest price to highest price.
- **AC-03:** The customer can sort products from highest price to lowest price.
- **AC-04:** Sorting does not remove active size filters.
- **AC-05:** The displayed product order changes immediately after selection.
- **AC-06:** The selected sort option remains consistent until changed by the customer.

---

## US-APP-004: Add Products to the Shopping Cart

### User Story

**As a** customer,  
**I want** to add a product to the shopping cart,  
**So that** I can purchase one or more products together.

### Acceptance Criteria

- **AC-01:** Every product displays an **Add to cart** action.
- **AC-02:** Selecting **Add to cart** adds one unit of the product to the floating cart.
- **AC-03:** Adding the same product again increases its quantity instead of creating an unrelated duplicate entry.
- **AC-04:** The cart quantity badge updates immediately after a product is added.
- **AC-05:** The cart total updates immediately after a product is added.
- **AC-06:** The system does not allow the quantity to exceed the product's available stock.
- **AC-07:** The cart provides feedback when a product reaches its stock limit.
- **AC-08:** Added cart data is persisted in browser local storage.

---

## US-APP-005: View and Manage the Shopping Cart

### User Story

**As a** customer,  
**I want** to open and manage my shopping cart,  
**So that** I can review and adjust my selected products before checkout.

### Acceptance Criteria

- **AC-01:** The customer can open the floating cart using the cart control.
- **AC-02:** The cart displays product image, title, size, unit price, quantity, and line total.
- **AC-03:** The customer can increase or decrease the quantity of a cart product.
- **AC-04:** Decreasing quantity below one removes the product from the cart.
- **AC-05:** The customer can remove a product directly from the cart.
- **AC-06:** The cart quantity and total amount update after every change.
- **AC-07:** The cart displays a clear empty state when no products are present.
- **AC-08:** The cart is only presented on the checkout-ready side panel and can be closed without losing data.

---

## US-APP-006: Preserve Cart and Product State

### User Story

**As a** customer,  
**I want** my cart and product quantities to be preserved when I reload or revisit the application,  
**So that** I do not lose my shopping progress.

### Acceptance Criteria

- **AC-01:** Cart items are saved in browser local storage.
- **AC-02:** Updated product stock values are saved in browser local storage.
- **AC-03:** Reloading the application restores the previously saved cart.
- **AC-04:** Reloading the application restores previously saved product stock values.
- **AC-05:** Invalid or missing local storage data must not prevent the application from loading.
- **AC-06:** Removed cart items remain removed after a reload.

---

## US-APP-007: Enter Checkout Address

### User Story

**As a** customer,  
**I want** to enter my delivery address during checkout,  
**So that** the order can be prepared for delivery.

### Acceptance Criteria

- **AC-01:** The address form is available after checkout begins.
- **AC-02:** The customer can enter required address details.
- **AC-03:** Required fields are validated before the order is submitted.
- **AC-04:** Invalid or incomplete information prevents order submission and provides feedback.
- **AC-05:** Valid address information allows the customer to proceed to order confirmation.
- **AC-06:** The address form is accessible and usable on mobile and desktop layouts.

---

## US-APP-008: Complete an Order

### User Story

**As a** customer,  
**I want** to complete checkout and receive confirmation,  
**So that** I know my order was submitted successfully.

### Acceptance Criteria

- **AC-01:** The customer can submit a valid order from the cart and address flow.
- **AC-02:** Successful submission opens or displays an order-success confirmation.
- **AC-03:** The confirmation identifies that the order was completed successfully.
- **AC-04:** The cart is cleared after successful checkout.
- **AC-05:** The customer can return to the product catalog after confirmation.
- **AC-06:** Reloading after successful checkout does not restore previously purchased cart items.

---

## US-APP-009: Login to the Application

### User Story

**As a** customer,  
**I want** to open a login experience,  
**So that** I can use account-related functionality where available.

### Acceptance Criteria

- **AC-01:** A login action or login page is accessible from the application navigation.
- **AC-02:** The login form collects the required credentials.
- **AC-03:** Invalid login submissions provide clear feedback.
- **AC-04:** Successful login navigates the customer to the authenticated application experience.
- **AC-05:** Login and authentication errors do not crash the application.

---

## US-APP-010: Navigate the Application

### User Story

**As a** customer,  
**I want** clear navigation and a responsive interface,  
**So that** I can move through the application easily on any device.

### Acceptance Criteria

- **AC-01:** The application header provides access to supported navigation options.
- **AC-02:** Supported routes load the correct application module.
- **AC-03:** Unsupported routes do not break the application.
- **AC-04:** The layout adapts to desktop and mobile viewport sizes.
- **AC-05:** Interactive controls are visible and usable on touch and pointer devices.

## Cross-Module Negative Scenarios

- The application must not crash if product data is unavailable.
- The application must not allow cart quantities above stock limits.
- The application must not submit checkout data when required fields are missing.
- The application must not lose valid cart data because of a page refresh.
- The application must not duplicate a cart product entry when quantity is increased.

## Definition of Done

- The implemented functionality matches the acceptance criteria for the relevant module.
- Unit and integration tests cover the main product, filter, sort, cart, and storage behavior.
- End-to-end tests cover adding and removing products from the cart.
- The application builds successfully for production.
- The application works without JavaScript runtime errors in the supported browsers.
- Responsive layouts are verified on desktop and mobile viewports.
