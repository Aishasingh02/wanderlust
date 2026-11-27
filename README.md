# Wanderlust 🏡

Wanderlust is a full-stack accommodation booking web application inspired by Airbnb. It allows users to explore property listings, view accommodation details, manage wishlists, make bookings, and share reviews.

The project was initially built using Node.js, Express.js, MongoDB and EJS. It was later converted into a MERN application with a React frontend and a separate Express backend, providing a more interactive and component-based user experience.

## Features

### Authentication & Authorization
- User registration and login
- Session-based authentication using Passport.js
- Protected routes for authenticated users
- Role-based access control for administrative operations

### Listings
- Browse accommodation listings
- View detailed listing information
- Create new listings
- Edit and delete listings
- Listing image support
- Search and filter listings

### Bookings & Trips
- Book accommodations
- Manage bookings
- View upcoming and previous trips
- Prevent overlapping bookings for the same listing

### Reviews
- Add reviews to listings
- View listing reviews
- Delete reviews

### Wishlist
- Save listings to wishlist
- Remove listings from wishlist
- View saved accommodations

### Additional Features
- Responsive UI
- Theme switching
- Flash messages for user feedback
- Form validation and error handling

## Tech Stack

### Frontend
- React.js
- React Router
- Context API
- JavaScript
- HTML5
- CSS3
- Bootstrap

### Backend
- Node.js
- Express.js
- REST APIs
- Passport.js
- Express Sessions
- Middleware-based authentication and authorization

### Database
- MongoDB
- Mongoose

### Development Tools
- Git
- GitHub
- npm
- Postman

## Application Architecture

```text
                    User
                     |
                     v
              React Frontend
                     |
              HTTP Requests
                     |
                     v
             Express REST API
                     |
          +----------+----------+
          |          |          |
          v          v          v
    Middleware   Business    Validation
    & Sessions    Logic       (Joi)
          |          |
          +----------+
                     |
                     v
                Mongoose ODM
                     |
                     v
                  MongoDB
```

The React frontend communicates with the Express backend through HTTP requests. The backend handles authentication, authorization, request validation, business logic and database operations. MongoDB stores application data, which is accessed through Mongoose models.

## Project Structure

```text
Wanderlust/
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── views
