#!/bin/sh
# Daily reminders and video cleanup. Replaces the Vercel Cron job.
# Run by /etc/cron.d/qcn as the qcn user.
SECRET=$(grep -E '^CRON_SECRET=' /etc/qcn/qcn.env | cut -d= -f2- | tr -d "\"'")
curl -fsS --max-time 300 -H "Authorization: Bearer $SECRET" http://127.0.0.1:3000/api/cron/daily 2>&1 | logger -t qcn-daily
