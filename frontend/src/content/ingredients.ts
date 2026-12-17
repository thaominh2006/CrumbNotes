export type IngredientGroup =
  | "Bột"
  | "Chất béo và sữa"
  | "Trứng và đường"
  | "Chất tạo nở"
  | "Tạo đông và hương vị";

export interface IngredientGuide {
  slug: string;
  name: string;
  group: IngredientGroup;
  summary: string;
  about: string[];
  tips: string[];
  substitutes: string[];
  mistakes: string[];
  storage: string;
}

export const INGREDIENT_GROUPS: IngredientGroup[] = [
  "Bột",
  "Chất béo và sữa",
  "Trứng và đường",
  "Chất tạo nở",
  "Tạo đông và hương vị",
];

export const INGREDIENT_GUIDES: IngredientGuide[] = [
  {
    slug: "bot-mi-so-8",
    name: "Bột mì số 8",
    group: "Bột",
    summary: "Bột ít đạm, cho bánh bông lan, cupcake và bánh quy mềm xốp.",
    about: [
      "Bột mì được phân loại theo hàm lượng đạm (protein). Bột mì số 8 có hàm lượng đạm thấp, khi nhào hoặc trộn sẽ tạo ra ít gluten nên cấu trúc bánh mềm, xốp và tơi.",
      "Vì vậy loại bột này hợp với các món cần độ mềm nhẹ như bánh bông lan, cupcake, bánh chiffon và một số loại bánh quy.",
    ],
    tips: [
      "Luôn rây bột ít nhất một lần trước khi trộn để bột tơi và không vón cục.",
      "Trộn bột vừa đủ đến khi không còn vệt bột khô, trộn quá lâu sẽ làm bánh bị dai.",
      "Cân bằng cân điện tử thay vì đong bằng cốc để định lượng chính xác.",
    ],
    substitutes: [
      "Nếu công thức ghi bột mì số 8 mà bạn chỉ có bột mì đa dụng, vẫn làm được nhưng bánh sẽ chắc hơn một chút.",
      "Có thể thay một phần bột bằng bột bắp (tinh bột ngô) để bánh mềm hơn, nên thử với lượng nhỏ trước.",
    ],
    mistakes: [
      "Dùng bột số 8 để làm bánh mì: bánh khó nở phồng và thiếu độ dai cần thiết.",
      "Không rây bột nên bánh bị vón và có những đốm bột khô.",
    ],
    storage:
      "Đựng trong hộp kín, để nơi khô ráo và thoáng mát, tránh ẩm và côn trùng. Nếu bột có mùi lạ hoặc vón cục do ẩm thì không nên dùng.",
  },
  {
    slug: "bot-mi-so-11",
    name: "Bột mì số 11 (đa dụng)",
    group: "Bột",
    summary: "Bột đa dụng có độ đạm vừa phải, dùng được cho nhiều loại bánh.",
    about: [
      "Bột mì số 11 thường được bán dưới tên bột mì đa dụng. Hàm lượng đạm ở mức trung bình nên dùng được cho bánh quy, bánh bông lan kiểu đặc, bánh ngọt, bánh pancake và cả một số loại bánh mì đơn giản.",
      "Đây là loại bột nên có sẵn trong bếp của người mới bắt đầu vì dễ mua và dùng được cho nhiều công thức.",
    ],
    tips: [
      "Với bánh mì cần nhiều độ dai, nhiều công thức dùng bột có hàm lượng đạm cao hơn; hãy làm đúng loại bột công thức yêu cầu.",
      "Khi làm bánh quy, trộn bột vào bơ đường vừa đủ để bánh giòn bở chứ không dai.",
      "Cân bột bằng cân điện tử, vì một cốc bột có thể chênh nhau đáng kể tùy cách múc.",
    ],
    substitutes: [
      "Có thể dùng thay bột số 8 cho bánh bông lan, bánh sẽ hơi chắc hơn.",
      "Thay bột bánh mì bằng bột đa dụng thì bánh sẽ ít dai hơn.",
    ],
    mistakes: [
      "Nhào bột quá lâu khi làm bánh quy hoặc bánh ngọt làm bánh bị dai.",
      "Múc bột bằng cốc nén chặt khiến thừa bột, bánh khô và cứng.",
    ],
    storage:
      "Giữ trong hộp kín, nơi khô mát. Có thể để ngăn mát hoặc ngăn đá một thời gian ngắn trước khi dùng để hạn chế mọt trong mùa nồm ẩm.",
  },
  {
    slug: "bo-lat",
    name: "Bơ lạt",
    group: "Chất béo và sữa",
    summary: "Bơ không muối, giúp bạn kiểm soát độ mặn và cho bánh thơm béo.",
    about: [
      "Bơ lạt là bơ không thêm muối. Trong làm bánh người ta ưu tiên bơ lạt vì độ mặn của bơ có muối khác nhau theo từng hãng, làm khó kiểm soát vị của bánh.",
      "Bơ mang lại hương thơm, độ béo, độ mềm và giúp bánh có kết cấu bở hoặc xốp tùy cách đánh.",
    ],
    tips: [
      "Công thức ghi bơ để nhiệt độ phòng nghĩa là bơ đủ mềm để ấn nhẹ thì lún, nhưng chưa chảy.",
      "Khi đánh bơ với đường, đánh đến khi bơ chuyển màu nhạt và bông nhẹ, đây là bước giúp bánh xốp.",
      "Với bánh quy giòn bở, dùng bơ lạnh cắt nhỏ để không bị chảy sớm.",
    ],
    substitutes: [
      "Có thể dùng bơ mặn nhưng nên giảm hoặc bỏ muối trong công thức, và nêm thử lượng nhỏ trước.",
      "Margarine dùng được nhưng hương vị kém thơm hơn bơ thật.",
    ],
    mistakes: [
      "Dùng bơ đã chảy lỏng khi công thức cần bơ mềm làm bánh bị dẹt và nhiều dầu.",
      "Để bơ quá lạnh khi đánh với đường làm hỗn hợp vón cục, không bông.",
    ],
    storage:
      "Bơ giữ trong ngăn mát, bọc kín để không hút mùi thực phẩm khác. Muốn giữ lâu hơn có thể chia nhỏ và để ngăn đá.",
  },
  {
    slug: "trung-ga",
    name: "Trứng gà",
    group: "Trứng và đường",
    summary: "Tạo cấu trúc, độ ẩm và độ nở cho bánh, nên dùng ở nhiệt độ phòng.",
    about: [
      "Trứng giúp liên kết nguyên liệu, tạo độ ẩm, màu vàng và giúp bánh nở. Lòng trắng khi đánh bông giữ được rất nhiều bọt khí, đây là nền tảng của bánh bông lan và bánh meringue.",
      "Các công thức trong Crumb Notes dùng trứng gà cỡ vừa, nặng khoảng 50 đến 60 g mỗi quả tính cả vỏ.",
    ],
    tips: [
      "Để trứng ra khỏi tủ lạnh khoảng 20 đến 30 phút trước khi dùng để trứng hòa quyện tốt với bơ.",
      "Đập trứng ra bát nhỏ trước, rồi mới cho vào tô lớn để tránh lẫn vỏ hoặc trứng hỏng.",
      "Khi tách lòng đỏ và lòng trắng, giữ dụng cụ khô và sạch, không dính dầu hoặc lòng đỏ.",
    ],
    substitutes: [
      "Có thể thay trứng cho bánh quy hoặc bánh ngọt đơn giản bằng các loại thay thế trứng, nhưng kết cấu sẽ khác và cần thử.",
      "Với bánh bông lan dựa vào lòng trắng đánh bông thì khó có thể thay thế.",
    ],
    mistakes: [
      "Cho trứng lạnh vào hỗn hợp bơ đường làm hỗn hợp bị tách, bánh kém mịn.",
      "Cho cả quả trứng vào một lần khi công thức yêu cầu thêm từng quả một.",
    ],
    storage:
      "Bảo quản trứng trong tủ lạnh, tránh rửa trước khi cất. Không dùng trứng nứt vỏ hoặc có mùi lạ. Món làm từ trứng chưa chín kỹ nên làm bằng trứng tươi và giữ lạnh.",
  },
  {
    slug: "duong-cat",
    name: "Đường cát",
    group: "Trứng và đường",
    summary: "Không chỉ làm ngọt, đường còn giữ ẩm và giúp bánh lên màu đẹp.",
    about: [
      "Đường cát (đường trắng hạt nhỏ) là loại đường phổ biến nhất trong làm bánh. Ngoài vị ngọt, đường giữ ẩm cho bánh, giúp bánh có màu vàng khi nướng và làm bọt trứng bền hơn khi đánh bông.",
      "Giảm đường quá nhiều sẽ làm thay đổi kết cấu, màu sắc và hạn sử dụng của bánh, nên chỉ giảm một chút và thử từng bước.",
    ],
    tips: [
      "Khi đánh lòng trắng, cho đường vào từng ít một để đường tan và lòng trắng bóng mượt.",
      "Với bánh ít ngọt, thử giảm khoảng một phần nhỏ đường rồi xem kết quả trước khi giảm thêm.",
      "Đường hạt nhỏ hòa tan nhanh hơn, phù hợp cho bánh cần đánh bông.",
    ],
    substitutes: [
      "Đường nâu cho bánh hương caramel đậm và ẩm hơn.",
      "Đường bột không thay thế đồng lượng cho đường cát trong mọi công thức vì có thêm tinh bột.",
    ],
    mistakes: [
      "Cho toàn bộ đường vào lòng trắng cùng lúc nên lòng trắng khó lên bông.",
      "Giảm đường quá nhiều khiến bánh nhạt màu, khô và dễ xẹp.",
    ],
    storage:
      "Đựng trong hộp kín, nơi khô ráo. Đường hút ẩm sẽ vón cục, cần tránh hơi nước.",
  },
  {
    slug: "duong-bot",
    name: "Đường bột",
    group: "Trứng và đường",
    summary: "Đường xay mịn, dùng cho kem bơ, lớp phủ và bánh quy mềm mịn.",
    about: [
      "Đường bột là đường được xay thật mịn, thường có thêm một lượng nhỏ tinh bột để không bị vón. Nhờ mịn nên đường bột tan rất nhanh, rất hợp để làm kem bơ, lớp phủ đường (icing) và rắc trang trí.",
      "Một số loại bánh quy mềm hoặc bánh bơ cũng dùng đường bột để có kết cấu mịn hơn.",
    ],
    tips: [
      "Rây đường bột trước khi trộn để không còn hạt vón.",
      "Khi rắc trang trí, đợi bánh nguội hẳn rồi mới rắc để đường không chảy.",
      "Làm lớp phủ đường bằng cách cho chất lỏng từng chút một, quá nhiều chất lỏng sẽ làm lớp phủ chảy.",
    ],
    substitutes: [
      "Có thể xay đường cát bằng máy xay khô thật mịn để thay thế, nhưng độ mịn thường không bằng loại mua sẵn.",
    ],
    mistakes: [
      "Không rây nên lớp phủ bị lợn cợn.",
      "Rắc đường bột lên bánh còn nóng khiến đường tan và thấm vào bánh.",
    ],
    storage:
      "Giữ kín, tránh ẩm. Đường bột dễ vón cục khi ẩm nên nên đậy chặt sau khi dùng.",
  },
  {
    slug: "men-no",
    name: "Men nở",
    group: "Chất tạo nở",
    summary: "Vi sinh vật giúp bột nhào của bánh mì và bánh bao nở xốp.",
    about: [
      "Men nở là nấm men, khi gặp nước ấm và đường hoặc tinh bột sẽ tạo khí, làm bột nở phồng và cho hương vị đặc trưng của bánh lên men.",
      "Men khô (instant) tiện lợi và dùng được trực tiếp trong bột. Men tươi cần dùng với lượng lớn hơn. Theo quy đổi phổ biến, lượng men khô instant chỉ bằng khoảng một phần ba lượng men tươi.",
    ],
    tips: [
      "Dùng nước ấm khoảng 30 đến 38 độ C. Nước quá nóng, trên khoảng 50 độ C, có thể làm men chết.",
      "Đặt bột ủ ở nơi ấm và không có gió lùa, ủ đến khi bột nở gấp khoảng đôi.",
      "Không để muối trực tiếp chạm men khi trộn, hãy trộn đều vào bột trước.",
    ],
    substitutes: [
      "Men khô instant và men khô hoạt động (active dry) khác nhau cách dùng. Hãy dùng đúng loại công thức yêu cầu.",
    ],
    mistakes: [
      "Dùng men đã hết hạn hoặc để lâu nên bột không nở.",
      "Ủ bột ở nơi quá nóng làm bột chua và mất cấu trúc.",
    ],
    storage:
      "Men chưa mở để nơi khô mát. Sau khi mở, đậy kín và để trong ngăn mát hoặc ngăn đá để giữ hoạt tính lâu hơn.",
  },
  {
    slug: "bot-no",
    name: "Bột nở (baking powder)",
    group: "Chất tạo nở",
    summary: "Chất tạo nở dùng cho bánh bông lan, cupcake, bánh quy và pancake.",
    about: [
      "Bột nở là hỗn hợp của chất có tính kiềm và chất có tính axit. Khi gặp nước và nhiệt, chúng phản ứng tạo khí giúp bánh nở xốp mà không cần lên men.",
      "Đây là chất tạo nở tiện lợi cho các loại bánh nướng nhanh, không cần chờ ủ bột như bánh mì.",
    ],
    tips: [
      "Đong bằng muỗng gạt ngang, không đong đầy tràn.",
      "Rây bột nở cùng với bột mì để phân bố đều.",
      "Sau khi trộn ướt và khô nên đưa bánh vào lò sớm vì phản ứng bắt đầu ngay khi gặp ẩm.",
    ],
    substitutes: [
      "Có thể tự làm bằng baking soda kết hợp chất có tính axit, nhưng cần đúng tỷ lệ nên người mới bắt đầu nên dùng bột nở có sẵn.",
    ],
    mistakes: [
      "Cho quá nhiều bột nở khiến bánh nở nhanh rồi xẹp, có vị lạ.",
      "Dùng bột nở đã để lâu, đã mất tác dụng nên bánh không nở.",
    ],
    storage:
      "Đậy kín, để nơi khô ráo. Để kiểm tra, cho một ít bột nở vào nước nóng: nếu sủi bọt mạnh là còn dùng được.",
  },
  {
    slug: "baking-soda",
    name: "Baking soda",
    group: "Chất tạo nở",
    summary: "Chất tạo nở mạnh, chỉ dùng khi có nguyên liệu có tính axit.",
    about: [
      "Baking soda (natri bicarbonat) cần có nguyên liệu mang tính axit như sữa chua, giấm, nước cốt chanh, mật ong hoặc cacao tự nhiên để phản ứng và tạo khí giúp bánh nở.",
      "Baking soda mạnh hơn bột nở rất nhiều nên chỉ cần dùng lượng nhỏ. Baking soda cũng giúp bánh quy lên màu nâu đẹp hơn.",
    ],
    tips: [
      "Chỉ dùng đúng lượng ghi trong công thức, đong cẩn thận bằng muỗng nhỏ.",
      "Trộn đều với bột khô trước, tránh để cục baking soda vón trong bột.",
    ],
    substitutes: [
      "Baking soda và bột nở không thay thế cho nhau theo tỷ lệ một đổi một.",
    ],
    mistakes: [
      "Dùng quá tay khiến bánh có vị kim loại hoặc vị giống xà phòng và màu bị sậm.",
      "Dùng khi công thức không có nguyên liệu axit nên bánh không nở.",
    ],
    storage: "Đậy kín, để nơi khô ráo, tránh hơi ẩm và mùi mạnh.",
  },
  {
    slug: "gelatin",
    name: "Gelatin",
    group: "Tạo đông và hương vị",
    summary: "Chất tạo đông cho panna cotta, mousse, bánh lạnh và thạch.",
    about: [
      "Gelatin là protein có nguồn gốc động vật, khi hòa tan trong chất lỏng nóng rồi để lạnh sẽ tạo thành khối đông mềm mịn. Gelatin được dùng cho panna cotta, mousse, bánh không cần lò nướng và thạch.",
      "Gelatin có hai dạng phổ biến là dạng lá và dạng bột. Độ đông của mỗi hãng khác nhau, nên hãy theo hướng dẫn trên bao bì khi quy đổi giữa hai dạng.",
    ],
    tips: [
      "Ngâm gelatin trong nước lạnh cho nở mềm rồi mới cho vào hỗn hợp ấm. Không đun sôi gelatin vì có thể làm giảm khả năng đông.",
      "Khuấy đến khi gelatin tan hoàn toàn, rồi để nguội và cho vào ngăn mát ít nhất vài giờ.",
      "Dùng ít hơn một chút nếu muốn món mềm run hơn, dùng nhiều hơn nếu cần món chắc để cắt miếng.",
    ],
    substitutes: [
      "Có thể thay bằng agar (bột rau câu) để làm món chay, nhưng kết cấu giòn chắc hơn và cách dùng khác, nên cần công thức riêng.",
    ],
    mistakes: [
      "Dùng trực tiếp với dứa, kiwi hoặc đu đủ tươi, các loại quả này có enzyme phá vỡ gelatin làm món không đông.",
      "Cho gelatin vào hỗn hợp đang sôi nên giảm độ đông.",
    ],
    storage:
      "Để nơi khô ráo, tránh ẩm. Món làm từ gelatin cần giữ trong ngăn mát và dùng trong vài ngày.",
  },
  {
    slug: "kem-tuoi",
    name: "Kem tươi (whipping cream)",
    group: "Chất béo và sữa",
    summary: "Kem sữa béo dùng để đánh bông, làm panna cotta, mousse và kem phủ.",
    about: [
      "Kem tươi dùng trong làm bánh là kem sữa có hàm lượng chất béo cao, thường từ khoảng 30% trở lên, nhờ vậy mới đánh bông được. Kem tươi khác với kem thực vật (topping), loại này thường đã có đường và có hương vị khác.",
      "Kem tươi dùng để đánh bông phủ bánh, làm nhân, và nấu trong các món như panna cotta hoặc ganache.",
    ],
    tips: [
      "Để kem thật lạnh, tốt nhất làm lạnh cả tô và phới đánh trước khi đánh.",
      "Đánh từ tốc độ thấp đến cao, dừng khi kem đạt độ cứng mong muốn: đỉnh mềm để kèm bánh, đỉnh cứng để phủ và tạo hình.",
      "Cho đường vào khi kem bắt đầu bông nhẹ.",
    ],
    substitutes: [
      "Không có kem tươi có thể dùng kem thực vật cho phần trang trí, nhưng kết cấu và hương vị sẽ khác.",
    ],
    mistakes: [
      "Đánh quá lâu khiến kem bị tách, thô và chuyển thành bơ.",
      "Kem không đủ lạnh nên không bông hoặc nhanh xẹp.",
    ],
    storage:
      "Giữ trong ngăn mát, dùng trong hạn ghi trên bao bì và dùng hết sau khi mở trong vài ngày. Kem đánh bông nên dùng ngay hoặc giữ lạnh.",
  },
  {
    slug: "sua-tuoi",
    name: "Sữa tươi không đường",
    group: "Chất béo và sữa",
    summary: "Chất lỏng làm mềm bột, thêm hương thơm và độ ẩm cho bánh.",
    about: [
      "Sữa tươi không đường được dùng trong bánh bông lan, bánh mềm, pancake và các món nấu như panna cotta. Sữa thêm độ ẩm, vị béo nhẹ và giúp bánh lên màu.",
      "Nên dùng sữa nguyên kem hoặc sữa tươi tiệt trùng không đường để dễ kiểm soát độ ngọt của công thức.",
    ],
    tips: [
      "Nhiều công thức cần sữa ở nhiệt độ phòng để hòa quyện với bơ và trứng.",
      "Với công thức cần sữa chua giả (buttermilk), thêm khoảng 1 muỗng canh nước cốt chanh vào 240 ml sữa, để 5 đến 10 phút rồi dùng.",
    ],
    substitutes: [
      "Có thể dùng sữa hạt không đường, nhưng hương vị và độ béo sẽ khác.",
      "Sữa có đường hoặc sữa hương vị sẽ làm thay đổi độ ngọt của bánh.",
    ],
    mistakes: [
      "Dùng sữa có đường mà vẫn giữ nguyên lượng đường trong công thức khiến bánh quá ngọt.",
      "Đun sữa sôi mạnh khi làm món tráng miệng làm sữa bị tách hoặc có lớp váng.",
    ],
    storage:
      "Sữa đã mở nắp để trong ngăn mát và dùng trong vài ngày, kiểm tra hạn dùng và mùi trước khi dùng.",
  },
  {
    slug: "bot-cacao",
    name: "Bột cacao",
    group: "Tạo đông và hương vị",
    summary: "Cho bánh vị và màu chocolate, cần rây và hòa tan đúng cách.",
    about: [
      "Bột cacao không đường là cacao đã loại bớt chất béo và nghiền mịn, cho vị chocolate đậm. Có hai loại phổ biến là cacao tự nhiên và cacao kiềm hóa (Dutch-process), mỗi loại có độ chua và màu khác nhau.",
      "Loại cacao ảnh hưởng đến phản ứng với chất tạo nở, nên hãy dùng đúng loại mà công thức yêu cầu.",
    ],
    tips: [
      "Rây cacao cùng bột mì để tránh vón cục.",
      "Hòa cacao với chất lỏng nóng như nước hoặc cà phê nóng giúp cacao tan tốt và hương vị đậm hơn.",
    ],
    substitutes: [
      "Không nên thay cacao bằng bột chocolate uống liền, vì loại này đã có đường và sữa.",
    ],
    mistakes: [
      "Dùng nhầm loại cacao nên bánh nở kém hoặc có vị lạ.",
      "Không rây nên bánh có những đốm cacao khô.",
    ],
    storage: "Đậy kín, để nơi khô mát, tránh ẩm để không vón cục.",
  },
  {
    slug: "pho-mai-kem",
    name: "Phô mai kem (cream cheese)",
    group: "Chất béo và sữa",
    summary: "Phô mai mềm vị chua nhẹ, dùng cho cheesecake, kem phủ và nhân bánh.",
    about: [
      "Phô mai kem là loại phô mai tươi mềm, béo mịn và có vị chua nhẹ. Đây là nguyên liệu chính của cheesecake, và cũng dùng để làm kem phủ cho các loại bánh.",
      "Với cheesecake và kem phủ, nên dùng loại dạng khối nguyên béo vì loại dạng hộp phết bánh mì thường mềm và nhiều nước hơn.",
    ],
    tips: [
      "Để phô mai mềm ở nhiệt độ phòng trước khi đánh để mịn, không vón cục.",
      "Đánh vừa phải, đánh quá lâu làm hỗn hợp loãng và bánh dễ nứt khi nướng.",
      "Cho các nguyên liệu khác vào từng chút một và ở nhiệt độ phòng cho dễ hòa quyện.",
    ],
    substitutes: [
      "Mascarpone cho hương vị béo nhẹ hơn và ít chua hơn.",
      "Kết hợp phô mai kem với sữa chua đặc để giảm béo, nhưng kết cấu sẽ khác.",
    ],
    mistakes: [
      "Dùng phô mai còn lạnh nên bột bánh bị vón cục.",
      "Đánh quá lâu hoặc nướng ở nhiệt độ quá cao làm cheesecake bị nứt.",
    ],
    storage:
      "Giữ trong ngăn mát, bọc kín sau khi mở và dùng trong thời gian ngắn theo hạn trên bao bì.",
  },
];

export function getIngredientBySlug(slug: string): IngredientGuide | undefined {
  return INGREDIENT_GUIDES.find((item) => item.slug === slug);
}
