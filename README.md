# Ticket Search Dashboard - Backend

## Overview

This backend service provides ticket search functionality using NestJS, PostgreSQL, and PostGIS. It exposes a REST API that allows users to search tickets within a geographic bounding box and apply additional filters.

## Technologies

* NestJS
* TypeScript
* PostgreSQL
* PostGIS
* TypeORM

## Features

* Bounding box (bbox) spatial search
* Status filtering
* Station code filtering
* Utility type filtering
* PostGIS spatial queries
* Server-side pagination
* Summary statistics
* RESTful API design

## Prerequisites

* Node.js 18+
* PostgreSQL 14+
* PostGIS Extension

## Installation

Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=tickets_db
PORT=3000
```

## Database Setup

Enable PostGIS:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Run the provided schema:

```sql
DROP TABLE IF EXISTS tickets;
DROP TABLE IF EXISTS station_codes;

CREATE TABLE station_codes (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) NOT NULL,
  utility_type VARCHAR(50) NOT NULL
);

CREATE TABLE tickets (
  id SERIAL PRIMARY KEY,
  ticket_no VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  priority VARCHAR(50) NOT NULL,
  station_code_id INT REFERENCES station_codes(id),
  pre_completed_at TIMESTAMP NULL,
  office_clear_at TIMESTAMP NULL,
  geom GEOMETRY(Point, 4326) NOT NULL
);

CREATE INDEX tickets_geom_idx ON tickets USING GIST (geom);
```

## Running the Application

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run build
npm run start:prod
```

## API Endpoint

### Search Tickets

```http
GET /api/tickets/search
```

### Query Parameters

| Parameter   | Required | Description                 |
| ----------- | -------- | --------------------------- |
| bbox        | Yes      | minLng,minLat,maxLng,maxLat |
| status      | No       | Ticket status               |
| stationCode | No       | Station code                |
| utilityType | No       | Utility type                |
| page        | No       | Page number                 |
| limit       | No       | Records per page            |

### Example Request

```http
GET /api/tickets/search?bbox=-180,-90,180,90&page=1&limit=5
```

### Example Response

```json
{
  "summary": {
    "total": 25,
    "page": 1,
    "limit": 5,
    "totalPages": 5,
    "byStatus": {
      "OPEN": 3,
      "CLOSED": 2
    }
  },
  "data": []
}
```

## Architecture

* Controller Layer: Handles incoming requests.
* Service Layer: Business logic and query building.
* Repository Layer: Database interaction through TypeORM.
* PostGIS: Spatial filtering using bounding boxes.

## Author

David Popoola
