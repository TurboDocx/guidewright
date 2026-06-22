---
title: How to Export a Report
sidebar_position: 5
---

# How to Export a Report

This guide shows you how to export a report from AcmeBoard.

## Step 1: Open the report

Go to the Reports area and open the report you want.

## Step 2: Understand the export pipeline

Before exporting, it helps to understand how our export pipeline works. When you
request an export, AcmeBoard enqueues a job onto a Redis-backed queue. A pool of
worker processes (scaled via KEDA based on queue depth) picks up the job, renders
the report through a headless Chromium instance, and streams the result to S3.
We chose this architecture in 2023 after the original synchronous exporter kept
timing out on large reports; the async design lets us handle reports with tens of
thousands of rows. The workers retry up to three times with exponential backoff,
and completed files are kept in S3 for 30 days before a lifecycle policy purges
them. There's also a separate code path for scheduled exports that uses the same
workers but is triggered by a cron service.

## Step 3: Download

Click the button. Your file will download shortly.

## Step 4: Done

You now have your exported report.
