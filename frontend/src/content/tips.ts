export interface TipSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export interface TipArticle {
  slug: string;
  title: string;
  summary: string;
  readMinutes: number;
  topic: "Căn bản" | "Kỹ thuật" | "Bảo quản";
  sections: TipSection[];
}

export const TIP_ARTICLES: TipArticle[] = [
  {
    slug: "can-nguyen-lieu-thay-vi-dong-coc",
    title: "Vì sao nên cân nguyên liệu thay vì đong bằng cốc",
    summary:
      "Một cốc bột có thể chênh nhau vài chục gram, và đó là lý do bánh lúc xốp lúc khô.",
    readMinutes: 3,
    topic: "Căn bản",
    sections: [
      {
        heading: "Cùng một cốc nhưng khối lượng khác nhau",
        paragraphs: [
          "Làm bánh là phép tính chính xác. Với bột, cách múc, nén hoặc rây trước rồi mới đong có thể làm một cốc bột nặng nhẹ khác nhau khá nhiều.",
          "Thừa bột khiến bánh khô và đặc, thiếu bột khiến bánh bị nhão hoặc xẹp. Vì vậy các công thức trên Crumb Notes ghi định lượng bằng gram và ml.",
        ],
      },
      {
        heading: "Cách cân đúng",
        list: [
          "Đặt tô lên cân rồi bấm nút tare (về 0) trước khi cho nguyên liệu.",
          "Cân từng nguyên liệu vào cùng một tô, bấm tare sau mỗi lần để đỡ rửa dụng cụ.",
          "Với chất lỏng như sữa, có thể cân bằng gram nếu không có ca đong ml chính xác.",
        ],
      },
      {
        heading: "Nên mua gì",
        paragraphs: [
          "Một chiếc cân điện tử nhỏ, độ chính xác đến 1 gram, là khoản đầu tư đáng giá nhất cho người mới làm bánh.",
        ],
      },
    ],
  },
  {
    slug: "lam-nong-lo-dung-cach",
    title: "Làm nóng lò đúng cách",
    summary:
      "Lò chưa đủ nóng hoặc nóng không đúng như hiển thị là nguyên nhân hay gặp khiến bánh hỏng.",
    readMinutes: 3,
    topic: "Căn bản",
    sections: [
      {
        heading: "Vì sao phải làm nóng lò",
        paragraphs: [
          "Hầu hết công thức tính thời gian nướng khi lò đã đạt đúng nhiệt độ. Bỏ bánh vào lò còn nguội làm bánh nở kém, chín không đều và có thể bị đặc ruột.",
          "Thông thường nên bật lò trước khoảng 15 đến 20 phút. Lò nhỏ có thể nhanh hơn, lò lớn lâu hơn.",
        ],
      },
      {
        heading: "Kiểm tra nhiệt độ thật của lò",
        paragraphs: [
          "Nhiều lò gia đình hiển thị nhiệt độ lệch so với nhiệt độ bên trong. Một nhiệt kế lò nhỏ đặt trong lò sẽ cho bạn biết lò của mình nóng hơn hay yếu hơn bao nhiêu để chỉnh lại.",
        ],
      },
      {
        heading: "Một số lưu ý khác",
        list: [
          "Đặt khay ở tầng giữa lò nếu công thức không ghi gì khác.",
          "Hạn chế mở cửa lò trong giai đoạn đầu khi bánh đang nở, vì nhiệt thoát ra làm bánh dễ xẹp.",
          "Nếu dùng chế độ quạt đối lưu, nhiều hướng dẫn khuyên giảm nhiệt độ khoảng 10 đến 20 độ C và theo dõi bánh sớm hơn.",
        ],
      },
    ],
  },
  {
    slug: "danh-bong-long-trang-trung",
    title: "Đánh bông lòng trắng trứng không bị tách nước",
    summary:
      "Dụng cụ sạch khô và cho đường đúng lúc là bí quyết của lòng trắng bông mịn.",
    readMinutes: 4,
    topic: "Kỹ thuật",
    sections: [
      {
        heading: "Chuẩn bị",
        list: [
          "Dùng tô và phới thật sạch, khô, không dính dầu mỡ. Chỉ một chút dầu hoặc lòng đỏ cũng khiến lòng trắng khó bông.",
          "Tách trứng khi trứng còn lạnh sẽ dễ hơn, nhưng đánh bông lòng trắng ở nhiệt độ phòng sẽ bông tốt hơn.",
          "Nên đập từng quả trứng vào bát nhỏ để nếu có lòng đỏ lẫn vào thì không làm hỏng cả mẻ.",
        ],
      },
      {
        heading: "Từng bước đánh",
        paragraphs: [
          "Bắt đầu đánh tốc độ thấp đến khi lòng trắng nổi bọt, thêm vài giọt nước cốt chanh để bọt ổn định hơn, rồi tăng dần tốc độ.",
          "Khi lòng trắng bắt đầu bông trắng, cho đường vào từng ít một và tiếp tục đánh. Làm vậy đường tan đều và lòng trắng bóng mịn.",
        ],
      },
      {
        heading: "Nhận biết độ bông",
        list: [
          "Đỉnh mềm: nhấc phới lên, đỉnh bông cong xuống. Thường dùng cho bánh bông lan và chiffon.",
          "Đỉnh cứng: nhấc phới lên, đỉnh đứng thẳng. Dùng cho meringue.",
          "Đánh quá tay, lòng trắng sẽ khô, thô và tách nước, lúc này khó cứu lại.",
        ],
      },
    ],
  },
  {
    slug: "vi-sao-banh-bong-lan-bi-xep",
    title: "Vì sao bánh bông lan bị xẹp",
    summary:
      "Những nguyên nhân phổ biến và cách tránh để bánh bông lan phồng đẹp.",
    readMinutes: 4,
    topic: "Kỹ thuật",
    sections: [
      {
        heading: "Các nguyên nhân thường gặp",
        list: [
          "Trộn bột vào lòng trắng quá mạnh hoặc quá lâu làm mất các bọt khí đã đánh bông.",
          "Lòng trắng đánh chưa đủ hoặc đánh quá mức nên bọt không giữ được.",
          "Mở cửa lò khi bánh chưa định hình, nhiệt thoát ra làm bánh xẹp.",
          "Bánh chưa chín hẳn nhưng đã lấy ra khỏi lò.",
          "Lò quá nóng khiến bánh nở nhanh rồi xẹp, hoặc lò yếu khiến bánh không nở được.",
        ],
      },
      {
        heading: "Cách trộn đúng",
        paragraphs: [
          "Dùng spatula, xúc từ đáy lên theo động tác nhẹ nhàng, xoay tô và trộn đến khi hỗn hợp vừa đồng nhất. Trộn từng đợt nhỏ lòng trắng vào hỗn hợp lòng đỏ để giữ bọt khí.",
        ],
      },
      {
        heading: "Sau khi nướng",
        paragraphs: [
          "Thử chín bằng cách cắm que tăm vào giữa bánh, nếu rút ra sạch là bánh đã chín. Để bánh nguội dần theo hướng dẫn của công thức, một số loại như bánh chiffon thường được úp ngược khi nguội để giữ độ cao.",
        ],
      },
    ],
  },
  {
    slug: "danh-kem-tuoi-bong-dep",
    title: "Đánh kem tươi bông đẹp",
    summary:
      "Kem lạnh, dụng cụ lạnh và biết lúc dừng là ba điều cần nhớ.",
    readMinutes: 3,
    topic: "Kỹ thuật",
    sections: [
      {
        heading: "Giữ mọi thứ thật lạnh",
        paragraphs: [
          "Kem tươi đánh bông dễ nhất khi kem, tô và phới đều lạnh. Trời nóng, bạn có thể đặt tô đánh kem lên một tô nước đá lớn hơn.",
        ],
      },
      {
        heading: "Các mức độ bông",
        list: [
          "Đỉnh mềm: kem đặc, nhấc phới lên thì đỉnh cong xuống. Hợp để ăn kèm bánh hoặc trái cây.",
          "Đỉnh vừa: đỉnh giữ được hình nhưng đầu hơi cong. Hợp để phủ bánh.",
          "Đỉnh cứng: đỉnh đứng thẳng. Hợp để bắt hoa và tạo hình, nhưng sát với mức bị tách.",
        ],
      },
      {
        heading: "Nếu kem bị tách",
        paragraphs: [
          "Kem đánh quá sẽ thô và bắt đầu tách thành bơ. Nếu mới bị nhẹ, thêm một ít kem lỏng lạnh và trộn nhẹ tay bằng spatula có thể cứu được. Nếu đã tách rõ thì khó cứu lại.",
        ],
      },
    ],
  },
  {
    slug: "nguyen-lieu-o-nhiet-do-phong",
    title: "Vì sao công thức dặn để nguyên liệu ở nhiệt độ phòng",
    summary:
      "Bơ, trứng và sữa cùng nhiệt độ sẽ hòa quyện, cho bánh mịn và nở đều.",
    readMinutes: 2,
    topic: "Căn bản",
    sections: [
      {
        heading: "Nguyên liệu cùng nhiệt độ hòa quyện tốt hơn",
        paragraphs: [
          "Chất béo như bơ không hòa với nguyên liệu lạnh. Khi trộn trứng hoặc sữa lạnh vào bơ mềm, hỗn hợp dễ bị tách, bánh kém mịn và nở không đều.",
        ],
      },
      {
        heading: "Làm thế nào cho nhanh",
        list: [
          "Trứng: ngâm trong bát nước ấm khoảng 10 phút.",
          "Bơ: cắt nhỏ thành miếng và để vài chục phút, đủ mềm khi ấn nhẹ.",
          "Sữa: hâm ấm nhẹ, không để nóng.",
        ],
      },
      {
        heading: "Ngoại lệ",
        paragraphs: [
          "Một số công thức như bánh quy bơ giòn bở hoặc vỏ bánh tart lại cần bơ lạnh. Hãy làm đúng theo hướng dẫn trong từng công thức.",
        ],
      },
    ],
  },
  {
    slug: "bao-quan-banh-dung-cach",
    title: "Bảo quản bánh đúng cách",
    summary:
      "Mỗi loại bánh cần một cách giữ khác nhau để ngon và an toàn.",
    readMinutes: 3,
    topic: "Bảo quản",
    sections: [
      {
        heading: "Bánh có kem, phô mai, trứng sữa",
        paragraphs: [
          "Bánh có kem tươi, mousse, panna cotta hoặc cheesecake nên giữ trong ngăn mát và dùng trong vài ngày. Không để ngoài quá lâu: khi trời nóng chỉ nên để ngoài khoảng 1 giờ, thời tiết mát khoảng 2 giờ.",
        ],
      },
      {
        heading: "Bánh khô và bánh quy",
        list: [
          "Để bánh nguội hoàn toàn trước khi cho vào hộp kín, nếu không hơi nước sẽ làm bánh bị mềm.",
          "Cho thêm gói hút ẩm thực phẩm nếu thời tiết nồm.",
          "Bánh quy giòn có thể để hộp kín vài ngày, nếu mềm thì sấy lại ở lò nhiệt thấp vài phút.",
        ],
      },
      {
        heading: "Bánh bông lan không kem",
        paragraphs: [
          "Bọc kín bằng màng bọc thực phẩm hoặc cho vào hộp kín để bánh không bị khô. Bánh có phần nhân hoặc kem cần để ngăn mát.",
        ],
      },
      {
        heading: "Đông lạnh",
        paragraphs: [
          "Nhiều loại bánh nướng như bánh bông lan, bánh quy và vỏ bánh có thể cấp đông. Bọc kín từng phần, ghi ngày, rồi để rã đông từ từ trong ngăn mát trước khi dùng.",
        ],
      },
    ],
  },
  {
    slug: "dung-cu-co-ban-cho-nguoi-moi",
    title: "Dụng cụ cơ bản cho người mới làm bánh",
    summary:
      "Không cần mua nhiều, chỉ cần vài món đúng là bắt đầu làm bánh được.",
    readMinutes: 3,
    topic: "Căn bản",
    sections: [
      {
        heading: "Nên có trước",
        list: [
          "Cân điện tử: để định lượng chính xác theo gram.",
          "Tô trộn lớn, nhiều kích cỡ, ưu tiên inox hoặc thủy tinh.",
          "Phới lồng hoặc máy đánh trứng cầm tay: để đánh trứng, kem và hỗn hợp bột.",
          "Spatula silicon: để vét sạch tô và trộn bột nhẹ tay.",
          "Rây bột: để bột tơi và không vón.",
          "Khuôn bánh và giấy nến: chọn kích cỡ theo công thức bạn hay làm.",
        ],
      },
      {
        heading: "Rất nên có sau đó",
        list: [
          "Nhiệt kế lò: để biết nhiệt độ thật của lò.",
          "Dao cắt bánh hoặc dao răng cưa: để cắt bánh bông lan gọn gàng.",
          "Giá để nguội bánh: giúp bánh nguội đều, không đọng nước dưới đáy.",
        ],
      },
      {
        heading: "Lời khuyên",
        paragraphs: [
          "Hãy bắt đầu với những món bánh đơn giản dùng ít dụng cụ, rồi bổ sung dần khi bạn thấy thật sự cần.",
        ],
      },
    ],
  },
];

export function getTipBySlug(slug: string): TipArticle | undefined {
  return TIP_ARTICLES.find((item) => item.slug === slug);
}
