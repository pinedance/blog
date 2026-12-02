---
layout: page
title: Tags
permalink: /tags/
---

<section>
  <div class="row">
    <h2>All Tags</h2>
    <div class="tag-cloud">
      {% for tag in site.tags %}
        {% assign tag_slug = tag | first | slugify %}
        <a href="{{ '/tags/' | append: tag_slug | append: '/' | relative_url }}">{{ tag | first }}</a>
      {% endfor %}
    </div>
  </div>
</section>
