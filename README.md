# Stock Dashboard

## Overview

A browser app for exporting historical stock data. Users specify ticker symbols, a date range, and a reporting frequency. The frontend sends the request to a deployed Google Apps Script web app.

The project was built as a course exercise. The [course instructor’s project guide](https://shaytsaban.github.io/Vizu-IT-PAC/app.html) walks through how to build it.

## Features

- Request data for one or more stock tickers.
- Choose daily, weekly, or monthly data.
- Download a CSV or export the results to a new Google Sheets spreadsheet.

## Tech Stack

HTML, CSS, JavaScript, Tailwind CSS, Google Apps Script, and Google Sheets.

## Getting Started

Open `index.html` in a browser. Enter the ticker symbols, dates, and frequency, then choose a CSV download or a Google Sheets export. Both exports require access to the configured Apps Script deployment.

To use another deployment, set `SCRIPT_URL` in `assets/app.js`. The web app receives a POST with a JSON body containing `tickers`, `startDate`, `endDate`, `frequency`, and `action`. For `csv`, return a JSON object with a `csvData` string. For `sheet`, return a JSON object with a `sheetUrl` string.

## Repository Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Dashboard page and export form |
| `assets/styles.css` | Custom page styles and animations |
| `assets/app.js` | Validation, export controls, and Apps Script requests |

The Apps Script source is managed outside this repository.
