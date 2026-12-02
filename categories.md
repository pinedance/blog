---
layout: page
title: Categories
permalink: /categories/
---

{%- capture cat_entries -%}
{%- for category in site.categories -%}
  {%- assign cat_name = category | first -%}
  {%- assign cat_posts = category | last | sort: "date" | reverse -%}
  {%- assign latest_ts = cat_posts.first.date | date: "%Y%m%d%H%M%S" -%}
  {%- unless forloop.first -%}###{%- endunless -%}
  {{- latest_ts -}}|||{{- cat_name -}}
{%- endfor -%}
{%- endcapture -%}
{%- assign sorted_entries = cat_entries | split: "###" | sort | reverse -%}

<section>
  <div class="row">
    <h2>All Categories</h2>
    <div class="category-list">
      {% for entry in sorted_entries %}
        {% assign parts = entry | split: "|||" %}
        {% assign cat_name = parts[1] %}
        {% assign cat_posts = site.categories[cat_name] %}
        {% assign cat_slug = cat_name | slugify %}
        <a href="{{ '/categories/' | append: cat_slug | append: '/' | relative_url }}" class="category-item">
          <span class="name">{{ cat_name }}</span>
          <span class="count">{{ cat_posts | size }}</span>
        </a>
      {% endfor %}
    </div>
  </div>
</section>
