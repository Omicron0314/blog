---
title: 'Obsidian Remote Sync Setup'
date: 2026-07-26
summary: 'A method for syncing Obsidian notes using Cloudflare R2 object storage.'
categories: ['Notes']
tags: ['Obsidian', 'Cloudflare R2', 'Sync']
language: en
image: /static/images/obsidian-icon.png
translationKey: obsidian-remotely-save
authors: ['default']
---

> **Note:** This article was translated from the original Chinese by an AI.

## Background

I was originally using iCloud to sync my Obsidian notes (yep, I feel like iCloud is better than OneDrive even on Windows, awa), but [@mizorewww](https://x.com/mizorewww) said this might cause data loss and recommended the `remotely-save` plugin he was using. Combined with Cloudflare's R2 storage, you can sync your notes for free.

So I did a bit of research, read through the docs, and got it working.

---

You can also follow the [official documentation (all in English)](https://github.com/remotely-save/remotely-save/blob/master/docs/remote_services/s3_cloudflare_r2/README.md) for the detailed process.

---

## Install the Plugin

Open Obsidian and click the settings icon in the bottom-left corner.

Click `Community Plugins` in the sidebar.

Click `Browse`.

![obsidian-settings](/static/images/obsidian-settings.png)

Search for `remotely-save`, then install and enable it.

## Create a Cloudflare R2 Bucket

In the left sidebar, click `Storage and Databases`, then click `R2 Object Storage`.

Click `Create Bucket` in the top-right corner.

![cloudflare-R2](/static/images/cloudflare-R2.png)

Fill in a name and keep the other settings as default.

After creating it, go back to the R2 Object Storage page, scroll to the bottom-right, find Account Details, and click `Manage` to enter the API token management page.

Create an account API token.

![cloudflare-R2API](/static/images/cloudflare-R2API.png)

Fill in a name.

Note: change the permission to `Object Read and Write`.

Keep the rest as default.

## Fill in the API Token

(No screenshots here for privacy reasons.)

On the popup page, scroll to the very bottom, find the `endpoint` that starts with https, and copy it into remotely-save's endpoint field.

Copy the `Access Key ID` into access key ID.

Copy the `Secret Access Key` into secret Access key.

For region, fill in `us-east-1`.

Scroll down and check the connectivity. If it's connected, you're all set!