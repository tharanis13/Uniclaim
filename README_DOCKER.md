# Dockerizing Uniclaim

This project has been dockerized for easy setup and development.

## Project Structure

- **mongo**: Database service using the official MongoDB image.
- **server**: Node.js backend service.
- **client**: React/Vite frontend service.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running.

## How to Run

1.  Open your terminal in the `Uniclaim` directory.
2.  Run the following command to build and start all services:
    ```bash
    docker-compose up --build
    ```
3.  The services will be available at:
    - **Frontend**: [http://localhost:5173](http://localhost:5173)
    - **Backend API**: [http://localhost:5000/api](http://localhost:5000/api)
    - **MongoDB**: `localhost:27017`

## Stopping the Services

To stop and remove the containers, run:
```bash
docker-compose down
```

## Troubleshooting

- If the frontend cannot connect to the backend, ensure the `VITE_API_URL` in `docker-compose.yml` is correctly pointing to your local machine's IP or `localhost` if accessed from the host browser.
- The MongoDB data is persisted in a Docker volume named `mongo-data`.
