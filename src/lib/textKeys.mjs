/* 사이트 문구(data/texts.json)에 꼭 있어야 하는 항목. 빌드 전 점검(tools/check-config.mjs)이 이 목록으로 빠진 항목을 찾습니다.
   새 문구를 코드에서 쓰게 되면 여기에도 적고 data/texts.json 에도 넣습니다. (값이 글자 목록인 항목은 LIST_KEYS) */
export const TEXT_KEYS = {
  "menu": [
    "find",
    "track",
    "track_short",
    "quote",
    "business",
    "recruit",
    "kakao",
    "privacy",
    "art_cap",
    "more",
    "contact_heading",
    "stands_btn"
  ],
  "org": [
    "alt_name",
    "slogan",
    "keywords",
    "knows_about",
    "phone",
    "phone_tel",
    "phone_intl",
    "email",
    "street",
    "locality",
    "region",
    "postal",
    "address"
  ],
  "pages": [
    "default_title",
    "find_title",
    "find_desc",
    "quote_title",
    "quote_desc",
    "track_title",
    "track_desc",
    "confirm_title",
    "confirm_desc",
    "notfound_title",
    "notfound_desc",
    "notfound_text",
    "notfound_work",
    "notfound_home",
    "about_title",
    "blog_desc",
    "noscript"
  ],
  "home": [
    "work_btn",
    "about_btn",
    "biz_more",
    "record_more",
    "works_all",
    "cta_find",
    "cta_quote",
    "cta_track"
  ],
  "business": [
    "promise_heading",
    "contents_heading",
    "review_heading",
    "process_heading",
    "materials_heading",
    "areas_heading",
    "history_heading",
    "gallery_heading"
  ],
  "work": [
    "label_type",
    "label_purpose",
    "label_region",
    "label_keyword",
    "label_year",
    "label_client",
    "label_tags",
    "empty_desc",
    "to_materials",
    "all_works",
    "similar_quote"
  ],
  "about": [
    "certs_heading"
  ],
  "blog": [
    "summary_heading"
  ]
};
export const LIST_KEYS = ['org.knows_about'];
