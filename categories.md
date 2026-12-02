---
layout: page
title: Categories
permalink: /categories/
---

<section>
  <div class="row">
    <h2>All Categories</h2>
    <div class="category-list">
      {% for category in site.categories %}
        {% assign cat_slug = category | first | slugify %}
        <a href="{{ '/categories/' | append: cat_slug | append: '/' | relative_url }}" class="category-item">
          <span class="name">{{ category | first }}</span>
          <span class="count">{{ category | last | size }}</span>
        </a>
      {% endfor %}
    </div>
  </div>
</section>

