---
title: 'obsidian远程同步设置'
date: 2026-07-26
summary: 一种使用Cloudflare R2对象存储同步obsidian笔记的方法
categories: ['笔记']
tags: ['Obsidian', 'Cloudflare R2', '同步']
language: zh
image: /static/images/obsidian-icon.png
translationKey: obsidian-remotely-save
authors: ['default']
---
## 前情提要

本来是用iCloud同步（没错，感觉就算在Windows上iCloud也比OneDrive好用awa）我的obsidian笔记的，但是[@mizorewww](https://x.com/mizorewww)说这样可能会丢数据，推荐了他正在用的
`remotely-save`插件
再结合Cloudflare的R2存储，就能免费同步笔记啦。

于是，我自己稍微研究着看了下文档，搞定了。

---

具体流程也可查看[官方文档(全英文)](https://github.com/remotely-save/remotely-save/blob/master/docs/remote_services/s3_cloudflare_r2/README.md)

---

## 安装插件

打开obsidian，点左下角的设置

点边栏里的`Community Plugins`

点`Browse`

![obsidian-settings](/static/images/obsidian-settings.png)

搜索`remotely-save`，然后安装并启用

## 创建Cloudflare R2存储桶

在左侧边栏点`存储和数据库`，再点`R2对象存储`

点右上角`创建存储桶`

![cloudflare-R2](/static/images/cloudflare-R2.png)

填写名称，其他保持默认设置即可

创建完成后回到R2对象存储的页面，滑到右下角，账户详情，点`管理`，进入API令牌管理

创建account API 令牌

![cloudflare-R2API](/static/images/cloudflare-R2API.png)

填写名称

注意权限改成`对象读和写`

其他保持默认即可

## 填写API token

(涉及隐私就不放图了)

在弹出的页面滑到最下面，找到https开头的`endpoint`，复制到remotely-save的endpoint

复制`访问密钥 ID`到acces key ID

复制`机密访问密钥`到secret Access key

region填`us-east-1`

下滑检查连通性，如果是通的，就大功告成啦！