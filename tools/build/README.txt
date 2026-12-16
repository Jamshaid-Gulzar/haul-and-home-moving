Inner pages are generated. Edit the sources here, then run from the site folder:
  python -I tools/build/build_pages.py . tools/build <site.css v> <site.js v> <page.js v> <pages.css v>
  python -I tools/build/linkcheck.py .
build_pages.py also rewrites the header/footer of index.html and creates js/page.js
(page.tpl.js + the booking code copied from js/site.js).
Current versions: site.css 39, site.js 48, page.js 11, pages.css 31
