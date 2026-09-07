/* ══════════════════════════════════════════════════════════════
   content.js  -  SỬA MỌI THỨ Ở ĐÂY.
   Toàn bộ chữ, ảnh, và ba danh sách Note / Project / Lab nằm trong
   file này. Bốn file .html kia chỉ là cái khung rỗng, không cần đụng.

   Quy tắc duy nhất phải nhớ: chuỗi nằm trong "hai dấu nháy", các mục
   ngăn nhau bằng dấu phẩy. Muốn bỏ một mục thì xoá nguyên khối {...}
   của nó kèm dấu phẩy. Muốn thêm thì chép một khối rồi sửa.
   ══════════════════════════════════════════════════════════════ */
const CONTENT = {

  /* ── TRANG CHỦ ────────────────────────────────────────────── */
  name:  "Bân",                       /* dùng cho tiêu đề tab các trang con */
  hello: "Hello, I'm Bân",            /* dòng chữ lớn, chính là chỗ chạy hiệu ứng */

  /* Đổi ảnh: bỏ file ảnh vào cùng thư mục rồi ghi tên nó, ví dụ "toi.jpg".
     Cũng nhận đường dẫn đầy đủ https://... Ảnh dọc, khoảng 600x760 là đẹp. */
  photo:    "https://picsum.photos/seed/ban-portrait-desk/600/760",
  photoAlt: "Bân",

  /* Mô tả cho Google và cho ô xem trước lúc gửi link. */
  about: "Tran Huynh Gia Bao. CS student at FIT, HCMUS, in Ho Chi Minh City. Small tools and the notes that came out of building them.",

  /* Mấy dòng thông tin. Thêm bớt thoải mái, mỗi dòng là một cặp. */
  rows: [
    { k:"where", v:"Ho Chi Minh City, Vietnam" },
    { k:"doing", v:"CS student at FIT, HCMUS" },
    { k:"stack", v:"C++, Python, TypeScript" },
    { k:"now",   v:"Building this page. Working on Noxaris." }
  ],

  /* Mấy dòng liên hệ. url là chỗ bấm vào sẽ tới. */
  links: [
    { k:"github", v:"github.com/GiaBao264", url:"https://github.com/GiaBao264" },
    { k:"email",  v:"gbgamer264@gmail.com", url:"mailto:gbgamer264@gmail.com" }
  ],

  /* Dòng cuối trang, hiện ở cả 5 trang. */
  footer: { year:"2026", name:"GiaBao264", url:"https://github.com/GiaBao264" },

  back: "← back home",                /* chữ của nút quay về, ở các trang con */

  /* ── BA TRANG CON ─────────────────────────────────────────────
     title  chữ lớn đầu trang, cũng là tên hiện trên tab
     lead   một dòng giới thiệu ngay dưới
     empty  câu hiện ra khi items rỗng
     items  danh sách. Mỗi mục:
              name  tên, bắt buộc
              meta  chữ nhỏ bên phải, để "" nếu không cần
              desc  mô tả một hai câu
              url   để trống hoặc bỏ hẳn dòng này thì mục không bấm được
     ─────────────────────────────────────────────────────────── */
  pages: {

    note: {
      title: "Note",
      lead:  "Things I write down so I stop forgetting them. Mostly notes to myself.",
      empty: "Nothing written up yet. When something takes more than one evening to work out, it will land here.",
      items: []
    },

    project: {
      title: "Project",
      lead:  "Things I built, and the repositories they live in.",
      empty: "Nothing here yet.",
      items: [
        { name:"Noxaris",
          meta:"TypeScript",
          desc:"A Discord bot I am building. The application code sits in a private repository; the link goes to the public home of its terms of service and privacy policy, kept separate so they stay reachable when the bot is not.",
          url:"https://github.com/GiaBao264/noxaris-legal" },

        { name:"Lab2-API-FIREBASE-TDTT",
          meta:"Python, FastAPI",
          desc:"A notes app end to end: Firebase authentication, a FastAPI backend over Firestore, and a front end that can add, edit, search, categorise and count what you wrote.",
          url:"https://github.com/GiaBao264/Lab2-API-FIREBASE-TDTT" },

        { name:"SocketProgrammingProject",
          meta:"Python",
          desc:"Socket programming, built with Team 13.2 at the Faculty of Information Technology, HCMUS.",
          url:"https://github.com/GiaBao264/SocketProgrammingProject" },

        { name:"Lab1-API-TDTT",
          meta:"Python, FastAPI",
          desc:"An HTTP wrapper around a multilingual sentiment model, so a line of Vietnamese text can be scored with one request.",
          url:"https://github.com/GiaBao264/Lab1-API-TDTT" }
      ]
    },

    lab: {
      title: "Lab",
      lead:  "Small experiments that run in the browser. No purpose, that is the purpose.",
      empty: "Nothing running here yet. The first one is being built.",
      items: []
    },

    notfound: {
      title: "Not found",
      lead:  "There is no page at that address. It may have been renamed, or it never existed.",
      empty: "",
      items: []
    }
  }
};
