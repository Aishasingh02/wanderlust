\# Wanderlust



Wanderlust is a full-stack accommodation booking platform inspired by Airbnb. The project was initially developed using Node.js, Express.js, MongoDB, and EJS and was later converted into a MERN stack application with a separate React frontend and Express/Node.js backend.





\## Features



\### User Authentication



\* User registration and login

\* JWT-based authentication

\* Protected routes

\* Authentication state management



\### Listings



\* View available listings

\* View listing details

\* Create listings

\* Update listings

\* Delete listings

\* Listing image support



\### Bookings



\* Create bookings

\* View user bookings

\* Manage trips and bookings



\### Reviews



\* Add reviews to listings

\* View reviews

\* Delete reviews



\### Wishlist



\* Add listings to wishlist

\* Remove listings from wishlist

\* View saved listings



\## Tech Stack



\### Frontend



\* React.js

\* React Router

\* Context API

\* JavaScript

\* HTML5

\* CSS3

\* Bootstrap



\### Backend



\* Node.js

\* Express.js

\* REST APIs

\* JWT Authentication

\* Express Middleware



\### Database



\* MongoDB

\* Mongoose



\### Development Tools



\* Git

\* GitHub

\* npm

\* Postman



\## Project Structure



```text

Wanderlust/

│

├── backend/

│   ├── models/

│   ├── routes/

│   ├── views/

│   ├── public/

│   ├── utils/

│   ├── middleware.js

│   ├── schema.js

│   ├── app.js

│   ├── package.json

│   └── .gitignore

│

├── frontend/

│   ├── public/

│   ├── src/

│   │   ├── authentication/

│   │   ├── bookings/

│   │   ├── components/

│   │   ├── context/

│   │   ├── listings/

│   │   ├── css/

│   │   ├── App.js

│   │   └── index.js

│   └── package.json

│

├── package.json

└── .gitignore

```



\## Application Architecture



```text

User

&#x20; |

&#x20; v

React Frontend

&#x20; |

&#x20; | HTTP Requests

&#x20; v

Express.js REST API

&#x20; |

&#x20; | Authentication / Middleware

&#x20; v

Mongoose

&#x20; |

&#x20; v

MongoDB

```



The React frontend communicates with the Express backend through REST APIs. The backend handles authentication, validation, business logic, and database operations.



\## Authentication Flow



1\. The user registers or logs in through the React frontend.

2\. The request is sent to the Express backend.

3\. The backend validates the user credentials.

4\. A JWT token is generated after successful authentication.

5\. The frontend maintains the authentication state.

6\. Protected requests are authenticated using the token.

7\. Backend middleware verifies the token before allowing access to protected resources.



\## API Modules



| Module         | Functionality                            |

| -------------- | ---------------------------------------- |

| Authentication | Registration and login                   |

| Listings       | Create, read, update and delete listings |

| Bookings       | Create and view bookings                 |

| Reviews        | Add, view and delete reviews             |

| Wishlist       | Add, remove and view wishlist items      |



\## Installation



\### 1. Clone the repository



```bash

git clone https://github.com/Aishasingh02/wanderlust.git

cd wanderlust

```



\### 2. Install backend dependencies



```bash

cd backend

npm install

```



\### 3. Install frontend dependencies



```bash

cd ../frontend

npm install

```



\### 4. Configure Environment Variables



Create a `.env` file inside the `backend` directory.



```env

MONGO\_URI=your\_mongodb\_connection\_string

JWT\_SECRET=your\_secret\_key

PORT=5000

```



Do not commit the `.env` file to the repository.



\### 5. Start the Backend



```bash

cd backend

npm start

```



The backend runs on:



```text

http://localhost:5000

```



\### 6. Start the Frontend



Open another terminal:



```bash

cd frontend

npm start

```



The frontend runs on:



```text

http://localhost:3000

```



\## Key Concepts Demonstrated



\* MERN stack development

\* REST API design

\* React component-based architecture

\* React Router

\* Context API

\* JWT authentication

\* Express middleware

\* CRUD operations

\* MongoDB and Mongoose

\* Client-server communication

\* Protected routes

\* Backend validation

\* Error handling

\* Git and GitHub



\## Project Evolution



The original version of Wanderlust was developed using:



```text

Node.js + Express.js + MongoDB + EJS

```



The project was later converted into a MERN application:



```text

React.js + Node.js + Express.js + MongoDB

```



The conversion separated the frontend and backend responsibilities and replaced the server-rendered frontend with React components while continuing to use the existing backend and MongoDB architecture.



\## Future Improvements



\* Online payment integration

\* Advanced search and filtering

\* Map integration

\* Cloud-based image storage

\* Improved booking availability management

\* Email notifications

\* Production deployment



\## Author



Aisha Singh



GitHub: https://github.com/Aishasingh02



