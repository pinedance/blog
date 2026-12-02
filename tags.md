---
layout: page
title: Tags
permalink: /tags/
---

{%- capture tag_entries -%}
{%- for tag in site.tags -%}
  {%- assign tag_name = tag | first -%}
  {%- assign tag_posts = tag | last -%}
  {%- assign padded_count = tag_posts.size | prepend: "0000" | slice: -4, 4 -%}
  {%- unless forloop.first -%}###{%- endunless -%}
  {{- padded_count -}}|||{{- tag_name -}}
{%- endfor -%}
{%- endcapture -%}
{%- assign sorted_entries = tag_entries | split: "###" | sort | reverse -%}

<section>
  <div class="row">
    <h2>All Tags</h2>
    <div class="tag-cloud">
      {% for entry in sorted_entries %}
        {% assign parts = entry | split: "|||" %}
        {% assign tag_name = parts[1] %}
        {% assign tag_posts = site.tags[tag_name] %}
        {% assign tag_slug = tag_name | slugify %}
        <a href="{{ '/tags/' | append: tag_slug | append: '/' | relative_url }}">{{ tag_name }} <span class="tag-count">{{ tag_posts | size }}</span></a>
      {% endfor %}
    </div>
  </div>
</section>
