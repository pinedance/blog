# 지금의 흔적 (`blog.pinedance.click`)

Jekyll 4 + GitHub Pages 정적 블로그 저장소입니다.

## 개발 환경 준비

로컬 Ruby 버전 관리는 `asdf`를 사용합니다 (`.ruby-version` / `.tool-versions`: `3.4.13`).

```bash
asdf install
bundle install
```

## 로컬 실행 및 검증

```bash
# 로컬 개발 서버 실행 (_config.yml 기본값: http://localhost:8989)
bundle exec jekyll serve

# 프로덕션 정적 빌드 (_site/ 생성)
JEKYLL_ENV=production bundle exec jekyll build

# 내부 링크 및 HTML 검증 (빌드 후 실행)
bundle exec htmlproofer ./_site --disable-external --no-enforce-https
```

## 배포 흐름

- **Pull Request (`main`)**: `.github/workflows/jekyll.yml`이 프로덕션 Jekyll 빌드와 핵심 산출물(`_site/index.html`, `core.css`, `metadata.json`, `feed.xml`) 생성 여부를 검증합니다.
- **Push (`main`) / 수동 실행**: 빌드 통과 후 GitHub Pages(`github-pages` environment)에 자동 배포됩니다.

## 디렉토리 구조

- `_posts/` : 연도별 Markdown 포스트
- `_layouts/` : 공통·포스트·페이지·아카이브 레이아웃
- `_includes/` : `<head>`, 헤더, MathJax 등 공통 파셜
- `_sass/` : 디자인 토큰(`_tokens.scss`) 및 모듈형 스타일시트 (`assets/core.scss` 진입)
- `assets/` : 검색(`search/`), 각주(`footnotes.js`), 포스트 UI(`post.js`), 이미지·정적 자원
