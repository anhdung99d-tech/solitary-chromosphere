/**
 * SEO Article Generator Engine
 * Vua Thợ Content Engine v1.0
 * 
 * Tự động tạo bài viết SEO chuẩn E-E-A-T 
 * từ danh sách từ khóa đầu vào.
 */

// ============================================================
// STATE MANAGEMENT
// ============================================================
const state = {
    articles: [],          // Generated articles
    currentArticle: 0,     // Current preview index
    totalGenerated: 0,     // Total articles created ever
    history: [],           // History of generated batches
};

// ============================================================
// SEO ARTICLE TEMPLATES — THE CORE ENGINE
// ============================================================
const TEMPLATES = {
    troubleshoot: {
        name: 'Khắc phục sự cố',
        generateOutline: (mainKw, subKws, brand, domain, tone) => {
            const slug = toSlug(mainKw);
            const subKwList = subKws.split(',').map(k => k.trim()).filter(k => k);
            const subKwBold = subKwList.map(k => `**${k}**`).join(', ');
            const titleVariants = [
                `${capitalize(mainKw)} — Nguyên Nhân Và Cách Sửa Từ Thợ Chuyên Nghiệp`,
                `${capitalize(mainKw)}: Nguyên Nhân & Cách Khắc Phục Dứt Điểm`,
                `${capitalize(mainKw)} Phải Làm Sao? Hướng Dẫn Xử Lý An Toàn`,
            ];
            const title = titleVariants[Math.floor(Math.random() * titleVariants.length)];

            return {
                slug: slug,
                metaTitle: `${title} | ${brand}`,
                metaDesc: `${capitalize(mainKw)} là sự cố phổ biến tại nhà. Tìm hiểu nguyên nhân và cách xử lý dứt điểm từ đội ngũ thợ ${brand} với hơn 10 năm kinh nghiệm.`,
                title: title,
                mainKeyword: mainKw,
                subKeywords: subKwList,
                sections: buildTroubleshootSections(mainKw, subKwList, brand, domain, tone),
            };
        }
    },
    howto: {
        name: 'Hướng dẫn cách làm',
        generateOutline: (mainKw, subKws, brand, domain, tone) => {
            const slug = toSlug(mainKw);
            const subKwList = subKws.split(',').map(k => k.trim()).filter(k => k);
            const title = `Hướng Dẫn ${capitalize(mainKw)} Chi Tiết Từ A-Z Cho Người Mới`;

            return {
                slug: slug,
                metaTitle: `${title} | ${brand}`,
                metaDesc: `Hướng dẫn chi tiết cách ${mainKw} từ cơ bản đến nâng cao. Mẹo thực hành từ chuyên gia ${brand} giúp bạn thực hiện đúng cách, an toàn.`,
                title: title,
                mainKeyword: mainKw,
                subKeywords: subKwList,
                sections: buildHowToSections(mainKw, subKwList, brand, domain, tone),
            };
        }
    },
    review: {
        name: 'Đánh giá / So sánh',
        generateOutline: (mainKw, subKws, brand, domain, tone) => {
            const slug = toSlug(mainKw);
            const subKwList = subKws.split(',').map(k => k.trim()).filter(k => k);
            const title = `Đánh Giá ${capitalize(mainKw)} — So Sánh Chi Tiết & Lựa Chọn Tốt Nhất ${new Date().getFullYear()}`;

            return {
                slug: slug,
                metaTitle: `${title} | ${brand}`,
                metaDesc: `Đánh giá chi tiết ${mainKw}: ưu nhược điểm, so sánh giá cả, và gợi ý lựa chọn tốt nhất từ chuyên gia ${brand}.`,
                title: title,
                mainKeyword: mainKw,
                subKeywords: subKwList,
                sections: buildReviewSections(mainKw, subKwList, brand, domain, tone),
            };
        }
    },
    listicle: {
        name: 'Top danh sách',
        generateOutline: (mainKw, subKws, brand, domain, tone) => {
            const slug = toSlug(mainKw);
            const subKwList = subKws.split(',').map(k => k.trim()).filter(k => k);
            const title = `Top ${5 + Math.floor(Math.random() * 6)} ${capitalize(mainKw)} Bạn Cần Biết ${new Date().getFullYear()}`;

            return {
                slug: slug,
                metaTitle: `${title} | ${brand}`,
                metaDesc: `Tổng hợp danh sách ${mainKw} chi tiết nhất. Đánh giá từ chuyên gia ${brand} với kinh nghiệm thực tế.`,
                title: title,
                mainKeyword: mainKw,
                subKeywords: subKwList,
                sections: buildListicleSections(mainKw, subKwList, brand, domain, tone),
            };
        }
    },
    pillar: {
        name: 'Pillar / Tổng hợp',
        generateOutline: (mainKw, subKws, brand, domain, tone) => {
            const slug = toSlug(mainKw);
            const subKwList = subKws.split(',').map(k => k.trim()).filter(k => k);
            const title = `${capitalize(mainKw)}: Kiến Thức Tổng Hợp Từ A-Z [Cập Nhật ${new Date().getFullYear()}]`;

            return {
                slug: slug,
                metaTitle: `${title} | ${brand}`,
                metaDesc: `Tất tần tật về ${mainKw}: từ cơ bản đến nâng cao, được tổng hợp bởi đội ngũ chuyên gia ${brand}.`,
                title: title,
                mainKeyword: mainKw,
                subKeywords: subKwList,
                sections: buildPillarSections(mainKw, subKwList, brand, domain, tone),
            };
        }
    }
};

// ============================================================
// SECTION BUILDERS — each template type
// ============================================================

function buildTroubleshootSections(mainKw, subKws, brand, domain, tone) {
    const sections = [];
    const kw = mainKw;
    const year = new Date().getFullYear();

    // Intro paragraph (bold main keyword in first 100 words)
    sections.push({
        type: 'intro',
        content: `Tình trạng **${kw}** là một trong những sự cố phổ biến nhất tại các hộ gia đình Việt Nam. Nếu không xử lý kịp thời, sự cố này có thể dẫn đến hư hỏng thiết bị nghiêm trọng, thậm chí gây nguy hiểm đến tính mạng. Trong bài viết này, **đội ngũ kỹ thuật viên ${brand}** sẽ phân tích chi tiết nguyên nhân và hướng dẫn bạn cách khắc phục an toàn, dứt điểm — dựa trên kinh nghiệm xử lý hàng nghìn ca thực tế.`
    });

    // Section: What is it?
    sections.push({
        type: 'h2',
        title: `${capitalize(kw)} Là Gì? Vì Sao Bạn Không Nên Bỏ Qua?`,
        content: `Trước khi đi vào phần xử lý, hãy cùng hiểu bản chất sự cố. ${capitalize(kw)} xảy ra khi hệ thống hoạt động không đúng cách hoặc có dấu hiệu bất thường. Đây là tín hiệu cảnh báo quan trọng mà bạn tuyệt đối không nên bỏ qua.

**${brand}** khuyến cáo: Khi phát hiện tình trạng này, bạn nên ngừng sử dụng thiết bị liên quan và tiến hành kiểm tra ngay, hoặc gọi thợ chuyên nghiệp để được hỗ trợ.`
    });

    // Section: Causes with Image prompt
    const causeCount = Math.max(subKws.length, 5);
    let causesContent = `Dựa trên dữ liệu xử lý sự cố thực tế từ hệ thống ${brand}, dưới đây là các nguyên nhân phổ biến nhất:\n\n`;

    for (let i = 0; i < subKws.length; i++) {
        const pct = Math.floor(40 - i * 8);
        causesContent += `### ${i + 1}. ${capitalize(subKws[i])} (~${Math.max(pct, 5)}% các ca)\n\n`;
        causesContent += `**${capitalize(subKws[i])}** là một trong những nguyên nhân phổ biến gây ra tình trạng **${kw}**. Khi gặp hiện tượng này, bạn sẽ nhận thấy các dấu hiệu bất thường rõ rệt.\n\n`;
        causesContent += `**Dấu hiệu nhận biết:** Thiết bị hoạt động không bình thường, có thể kèm theo tiếng động lạ hoặc mùi bất thường.\n\n`;
        causesContent += `**Cách xử lý:**\n- **Tạm thời:** Ngừng sử dụng thiết bị, kiểm tra sơ bộ.\n- **Triệt để:** Liên hệ thợ chuyên nghiệp từ ${brand} để được kiểm tra và sửa chữa đúng kỹ thuật.\n\n`;
    }

    // If no sub keywords, add generic causes
    if (subKws.length === 0) {
        const genericCauses = ['Hư hỏng do sử dụng lâu ngày', 'Lắp đặt không đúng kỹ thuật', 'Thiếu bảo trì định kỳ', 'Tác động từ môi trường (ẩm, nóng)', 'Thiết bị kém chất lượng'];
        genericCauses.forEach((c, i) => {
            causesContent += `### ${i + 1}. ${c}\n\n`;
            causesContent += `${c} là nguyên nhân phổ biến gây ra **${kw}**. Điều này thường xảy ra khi thiết bị không được quan tâm đúng cách.\n\n`;
        });
    }

    sections.push({
        type: 'h2',
        title: `Nguyên Nhân ${capitalize(kw)} (Xếp Theo Mức Độ Phổ Biến)`,
        content: causesContent,
        imagePrompt: `📸 [Hình minh họa: Kỹ thuật viên đang kiểm tra thiết bị liên quan đến ${kw}]`
    });

    // Section: DIY diagnosis
    sections.push({
        type: 'h2',
        title: `Cách Tự Kiểm Tra Tại Nhà Trước Khi Gọi Thợ`,
        content: `Bạn có thể tự xác định sơ bộ nguyên nhân bằng **phương pháp loại trừ** sau:

### Bước 1: Quan sát và ghi nhận (2 phút)

Quan sát kỹ tình trạng hiện tại. Ghi nhận thời điểm xảy ra sự cố, tần suất, và các thiết bị đang hoạt động khi sự cố xảy ra.

### Bước 2: Ngắt kết nối và cô lập (3 phút)

Ngắt kết nối từng thiết bị một để xác định thiết bị nào gây ra sự cố. Đây là phương pháp loại trừ hiệu quả nhất.

### Bước 3: Kiểm tra bằng giác quan (2 phút)

- **Mắt:** Tìm dấu hiệu bất thường (cháy, ố, biến dạng)
- **Mũi:** Ngửi xem có mùi khét, mùi lạ không
- **Tai:** Lắng nghe tiếng kêu bất thường
- **Tay:** Sờ kiểm tra nhiệt độ (cẩn thận, đảm bảo an toàn)

### Bước 4: Kết luận sơ bộ (1 phút)

Dựa trên quan sát, xác định nguyên nhân có thể và quyết định tự xử lý hay gọi thợ.

> 💡 **Mẹo từ thợ ${brand}:** Nếu bạn không chắc chắn về nguyên nhân — hãy luôn chọn phương án an toàn là gọi thợ chuyên nghiệp.`
    });

    // Section: Cost table
    sections.push({
        type: 'h2',
        title: `Chi Phí Sửa Chữa Tham Khảo ${year}`,
        content: `| Hạng mục sửa chữa | Chi phí tham khảo |
| :--- | :--- |
| Kiểm tra, xác định nguyên nhân | 100.000 – 200.000đ |
| Sửa chữa nhỏ (thay linh kiện đơn giản) | 150.000 – 400.000đ |
| Sửa chữa trung bình | 400.000 – 800.000đ |
| Sửa chữa lớn (thay cụm, kéo dây mới) | 800.000 – 2.000.000đ |

> *Giá trên chỉ mang tính tham khảo. Đặt lịch qua **${brand}** để được báo giá minh bạch — thợ công khai chi phí trước khi thao tác, không phát sinh.*`
    });

    // Section: When to call pro
    sections.push({
        type: 'h2',
        title: `Khi Nào BẮT BUỘC Phải Gọi Thợ Chuyên Nghiệp?`,
        content: `Bạn **không nên tự xử lý** và cần gọi thợ ngay khi:

- ❌ Sự cố tái diễn nghiêm trọng dù đã xử lý sơ bộ
- ❌ Có mùi khét, tia lửa, hoặc dấu hiệu cháy
- ❌ Không xác định được nguyên nhân chính xác
- ❌ Nhà có trẻ nhỏ hoặc người lớn tuổi — cần xử lý khẩn cấp
- ❌ Bạn không có kinh nghiệm và đồ nghề chuyên dụng`,
        imagePrompt: `📸 [Hình minh họa: Kỹ thuật viên ${brand} đang kiểm tra và sửa chữa tại nhà khách]`
    });

    // Section: Prevention tips
    sections.push({
        type: 'h2',
        title: `Mẹo Phòng Tránh ${capitalize(kw)} Từ Chuyên Gia`,
        content: `Đội ngũ kỹ thuật ${brand} khuyến nghị **5 thói quen** giúp phòng tránh sự cố:

1. **Bảo trì định kỳ** — Kiểm tra và vệ sinh thiết bị mỗi 3-6 tháng.
2. **Sử dụng đúng công suất** — Không vượt quá giới hạn cho phép của thiết bị.
3. **Thay thế linh kiện đúng hạn** — Không chờ đến khi hỏng hoàn toàn mới thay.
4. **Lắp đặt bởi thợ chuyên nghiệp** — Đảm bảo đúng kỹ thuật ngay từ đầu.
5. **Gọi thợ ngay khi có dấu hiệu bất thường** — Phát hiện sớm, chi phí sửa chữa thấp hơn.`
    });

    // Conclusion (bold main keyword in last 100 words)
    sections.push({
        type: 'conclusion',
        content: `Tình trạng **${kw}** là tín hiệu cảnh báo quan trọng mà bạn không nên bỏ qua. Với hướng dẫn trên, bạn có thể tự kiểm tra sơ bộ để xác định nguyên nhân. Tuy nhiên, nếu sự cố phức tạp hoặc vượt quá khả năng xử lý — hãy để chuyên gia lo. **Tải ngay ứng dụng ${brand}** để đặt lịch thợ chuyên nghiệp: được xác minh lý lịch, báo giá minh bạch, bảo hành dịch vụ rõ ràng. Đừng để **${kw}** trở thành nguy cơ trong chính ngôi nhà của bạn.`
    });

    return sections;
}

function buildHowToSections(mainKw, subKws, brand, domain, tone) {
    const sections = [];
    sections.push({
        type: 'intro',
        content: `Bạn đang tìm cách **${mainKw}** nhưng chưa biết bắt đầu từ đâu? Bài viết này từ **đội ngũ chuyên gia ${brand}** sẽ hướng dẫn bạn từng bước chi tiết, dễ hiểu, áp dụng ngay tại nhà mà không cần kinh nghiệm trước đó.`
    });
    sections.push({
        type: 'h2',
        title: `Chuẩn Bị Trước Khi ${capitalize(mainKw)}`,
        content: `Trước khi bắt tay vào thực hiện, bạn cần chuẩn bị:\n\n- **Dụng cụ cần thiết:** Liệt kê các dụng cụ cơ bản phù hợp.\n- **Vật tư / linh kiện:** Mua sẵn tại cửa hàng hoặc online.\n- **An toàn:** Đảm bảo ngắt nguồn điện, nước nếu cần.\n- **Thời gian dự kiến:** 30 phút – 1 giờ tùy mức độ.`
    });
    sections.push({
        type: 'h2',
        title: `Hướng Dẫn ${capitalize(mainKw)} Chi Tiết Từng Bước`,
        content: generateStepByStep(mainKw, subKws, brand, 5)
    });
    sections.push({
        type: 'h2',
        title: `Lỗi Thường Gặp Khi ${capitalize(mainKw)} Và Cách Khắc Phục`,
        content: `| Lỗi thường gặp | Nguyên nhân | Cách khắc phục |\n| :--- | :--- | :--- |\n| Không đạt kết quả mong muốn | Thực hiện sai bước hoặc thiếu dụng cụ | Kiểm tra lại từng bước theo hướng dẫn |\n| Thiết bị hỏng nặng hơn | Can thiệp không đúng kỹ thuật | Liên hệ thợ ${brand} ngay |\n| Tốn nhiều thời gian | Thiếu kinh nghiệm | Cân nhắc đặt thợ qua App ${brand} |`
    });
    sections.push({
        type: 'conclusion',
        content: `Hy vọng hướng dẫn **${mainKw}** trên đã giúp bạn tự tin xử lý tại nhà. Nếu gặp khó khăn hoặc sự cố phức tạp hơn dự kiến, đừng ngần ngại **tải App ${brand}** để đặt lịch thợ chuyên nghiệp — nhanh chóng, uy tín, báo giá minh bạch.`
    });
    return sections;
}

function buildReviewSections(mainKw, subKws, brand, domain, tone) {
    const sections = [];
    sections.push({
        type: 'intro',
        content: `Bạn đang phân vân không biết **${mainKw}** có thực sự tốt? Bài đánh giá chi tiết này từ **${brand}** sẽ phân tích mọi góc cạnh, giúp bạn đưa ra quyết định đúng đắn nhất.`
    });
    sections.push({ type: 'h2', title: `Tổng Quan Về ${capitalize(mainKw)}`, content: `Dưới đây là những thông tin tổng quan bạn cần biết trước khi lựa chọn. ${brand} sẽ phân tích dựa trên tiêu chí: chất lượng, giá cả, độ bền, và trải nghiệm thực tế.` });
    sections.push({ type: 'h2', title: `Ưu Điểm Nổi Bật`, content: `- ✅ Chất lượng đạt chuẩn thị trường\n- ✅ Giá thành hợp lý\n- ✅ Độ bền cao khi sử dụng đúng cách\n- ✅ Dễ tìm mua, nhiều lựa chọn` });
    sections.push({ type: 'h2', title: `Nhược Điểm Cần Lưu Ý`, content: `- ⚠️ Một số sản phẩm giá rẻ chất lượng không đồng đều\n- ⚠️ Cần lắp đặt đúng kỹ thuật\n- ⚠️ Nên mua từ nguồn uy tín` });
    sections.push({ type: 'h2', title: `So Sánh Với Các Lựa Chọn Khác`, content: `| Tiêu chí | ${capitalize(mainKw)} | Lựa chọn thay thế |\n| :--- | :--- | :--- |\n| Giá | ⭐⭐⭐ | ⭐⭐ |\n| Chất lượng | ⭐⭐⭐⭐ | ⭐⭐⭐ |\n| Độ bền | ⭐⭐⭐⭐ | ⭐⭐⭐ |\n| Dễ sử dụng | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |` });
    sections.push({
        type: 'conclusion',
        content: `Qua bài đánh giá **${mainKw}** trên, ${brand} hy vọng bạn đã có đủ thông tin để đưa ra quyết định. Nếu cần tư vấn hoặc lắp đặt, **tải App ${brand}** để được hỗ trợ ngay.`
    });
    return sections;
}

function buildListicleSections(mainKw, subKws, brand, domain, tone) {
    const sections = [];
    sections.push({
        type: 'intro',
        content: `Tổng hợp danh sách **${mainKw}** chi tiết và đầy đủ nhất — được chọn lọc bởi **đội ngũ chuyên gia ${brand}** dựa trên kinh nghiệm thực tế và đánh giá từ khách hàng.`
    });
    for (let i = 0; i < Math.max(subKws.length, 5); i++) {
        const itemName = subKws[i] || `Giải pháp số ${i + 1} tốt nhất cho ${mainKw}`;
        sections.push({
            type: 'h2',
            title: `${i + 1}. ${capitalize(itemName)}`,
            content: `**${capitalize(itemName)}** là một trong những lựa chọn hàng đầu khi nói đến **${mainKw}**. Với ưu điểm nổi bật về chất lượng và giá cả, đây là gợi ý đáng cân nhắc.\n\n- **Ưu điểm:** Chất lượng tốt, giá hợp lý\n- **Nhược điểm:** Cần tìm hiểu kỹ trước khi chọn\n- **Đánh giá từ ${brand}:** ⭐⭐⭐⭐`
        });
    }
    sections.push({
        type: 'conclusion',
        content: `Trên đây là danh sách **${mainKw}** được ${brand} tổng hợp và đánh giá. Nếu bạn cần tư vấn thêm hoặc hỗ trợ lắp đặt/sửa chữa, **tải App ${brand}** ngay hôm nay.`
    });
    return sections;
}

function buildPillarSections(mainKw, subKws, brand, domain, tone) {
    const sections = [];
    sections.push({
        type: 'intro',
        content: `Đây là bài viết tổng hợp toàn diện nhất về **${mainKw}** — từ kiến thức cơ bản đến nâng cao, được biên soạn bởi **${brand}**. Bookmark lại để tra cứu bất cứ lúc nào bạn cần.`
    });
    sections.push({ type: 'h2', title: `${capitalize(mainKw)} Là Gì?`, content: `Giải thích khái niệm cơ bản, nguồn gốc, và tầm quan trọng của **${mainKw}** trong đời sống hàng ngày.` });
    sections.push({ type: 'h2', title: `Phân Loại ${capitalize(mainKw)}`, content: `Các loại chính bạn cần biết, ưu nhược điểm từng loại, và cách chọn phù hợp với nhu cầu.` });
    subKws.forEach((kw, i) => {
        sections.push({ type: 'h2', title: `${capitalize(kw)}`, content: `Chi tiết về **${kw}** và mối liên hệ với **${mainKw}**. ${brand} phân tích dựa trên kinh nghiệm thực tế.` });
    });
    sections.push({ type: 'h2', title: `Câu Hỏi Thường Gặp (FAQ)`, content: generateFAQ(mainKw, subKws, brand) });
    sections.push({
        type: 'conclusion',
        content: `Bài tổng hợp về **${mainKw}** trên đây hy vọng đã giúp bạn có cái nhìn toàn diện. ${brand} cam kết cập nhật thường xuyên nội dung này. Nếu cần hỗ trợ, **tải App ${brand}** ngay!`
    });
    return sections;
}

// ============================================================
// HELPER: Generate step-by-step
// ============================================================
function generateStepByStep(mainKw, subKws, brand, steps) {
    let content = '';
    const stepDescriptions = [
        "Khảo sát và chuẩn bị khu vực làm việc",
        "Tiến hành kiểm tra và cô lập thiết bị",
        "Thực hiện thao tác chuyên môn cẩn trọng",
        "Vệ sinh và bảo dưỡng các chi tiết nhỏ",
        "Lắp ráp hoàn thiện và chạy thử nghiệm"
    ];
    for (let i = 1; i <= steps; i++) {
        const stepDesc = stepDescriptions[i - 1] || "Hoàn thiện quy trình kỹ thuật";
        content += `### Bước ${i}: ${stepDesc}\n\n`;
        content += `Thực hiện bước này một cách cẩn thận, tuân thủ đúng nguyên tắc an toàn. `;
        if (subKws[i - 1]) {
            content += `Đặc biệt lưu ý vấn đề liên quan đến **${subKws[i - 1]}** để tránh sai sót.`;
        }
        content += `\n\n`;
    }
    content += `> 💡 **Mẹo từ thợ ${brand}:** Luôn kiểm tra lại sau khi hoàn thành mỗi bước trước khi chuyển sang bước tiếp theo.\n`;
    return content;
}

// ============================================================
// HELPER: Generate FAQ
// ============================================================
function generateFAQ(mainKw, subKws, brand) {
    let faq = '';
    const questions = [
        `**${capitalize(mainKw)} có nguy hiểm không?**\n\nTùy mức độ. Nếu phát hiện dấu hiệu nghiêm trọng, hãy gọi thợ ${brand} ngay để được hỗ trợ.`,
        `**Chi phí xử lý ${mainKw} là bao nhiêu?**\n\nChi phí dao động từ 100.000 – 2.000.000đ tùy mức độ. Đặt lịch qua ${brand} để được báo giá minh bạch.`,
        `**Tôi có thể tự ${mainKw} tại nhà không?**\n\nCác trường hợp đơn giản có thể tự xử lý. Với sự cố phức tạp, nên để thợ chuyên nghiệp can thiệp.`,
    ];
    subKws.slice(0, 2).forEach(kw => {
        questions.push(`**${capitalize(kw)} phải làm sao?**\n\nKiểm tra theo hướng dẫn trong bài. Nếu không tự xử lý được, liên hệ ${brand} để được hỗ trợ nhanh nhất.`);
    });
    faq = questions.join('\n\n---\n\n');
    return faq;
}

// ============================================================
// RENDER ARTICLE TO MARKDOWN
// ============================================================
function renderArticleMarkdown(article, ctaText, websiteUrl) {
    let md = '';

    // SEO Meta block
    md += `> **Từ khóa chính:** ${article.mainKeyword}\n`;
    md += `> **Từ khóa phụ:** ${article.subKeywords.join(', ')}\n`;
    md += `> **Slug:** \`${article.slug}\`\n`;
    md += `> **Meta Title:** ${article.metaTitle}\n`;
    md += `> **Meta Description:** ${article.metaDesc}\n\n`;
    md += `---\n\n`;

    // Title
    md += `# ${article.title}\n\n`;

    // Sections
    article.sections.forEach(section => {
        switch (section.type) {
            case 'intro':
                md += `${section.content}\n\n---\n\n`;
                break;
            case 'h2':
                md += `## ${section.title}\n\n`;
                md += `${section.content}\n\n`;
                if (section.imagePrompt) {
                    md += `${section.imagePrompt}\n\n`;
                }
                md += `---\n\n`;
                break;
            case 'conclusion':
                md += `## Kết Luận\n\n`;
                md += `${section.content}\n\n`;
                md += `**${ctaText.replace('https://vuatho.com', websiteUrl)}**\n\n`;
                break;
        }
    });

    return md;
}

// ============================================================
// RENDER ARTICLE TO HTML (for preview)
// ============================================================
function renderArticleHTML(article, ctaText, websiteUrl) {
    let html = '';

    // SEO Meta preview
    html += `<div class="seo-meta-box">`;
    html += `<div class="meta-label">Google Search Preview</div>`;
    html += `<div class="meta-title">${escapeHtml(article.metaTitle)}</div>`;
    html += `<div class="meta-url">${escapeHtml(websiteUrl)}/${escapeHtml(article.slug)}</div>`;
    html += `<div class="meta-desc">${escapeHtml(article.metaDesc)}</div>`;
    html += `</div>`;

    // Article body
    html += `<div class="rendered-article">`;
    html += `<h1>${escapeHtml(article.title)}</h1>`;

    article.sections.forEach(section => {
        switch (section.type) {
            case 'intro':
                html += `<p>${markdownInlineToHtml(section.content)}</p><hr>`;
                break;
            case 'h2':
                html += `<h2>${escapeHtml(section.title)}</h2>`;
                html += convertMarkdownBlockToHtml(section.content);
                if (section.imagePrompt) {
                    html += `<div class="img-placeholder"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg> ${escapeHtml(section.imagePrompt)}</div>`;
                }
                html += `<hr>`;
                break;
            case 'conclusion':
                html += `<h2>Kết Luận</h2>`;
                html += `<p>${markdownInlineToHtml(section.content)}</p>`;
                html += `<p style="text-align:center;margin-top:24px;"><strong>${escapeHtml(ctaText)}</strong></p>`;
                break;
        }
    });

    html += `</div>`;
    return html;
}

// ============================================================
// MARKDOWN HELPERS
// ============================================================
function markdownInlineToHtml(text) {
    return escapeHtml(text)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
}

function convertMarkdownBlockToHtml(md) {
    const lines = md.split('\n');
    let html = '';
    let inTable = false;
    let inList = false;
    let listType = '';
    let tableRows = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Empty line
        if (line === '') {
            if (inList) { html += listType === 'ul' ? '</ul>' : '</ol>'; inList = false; }
            continue;
        }

        // Table
        if (line.startsWith('|')) {
            if (!inTable) {
                inTable = true;
                tableRows = [];
            }
            // Skip separator row
            if (line.match(/^\|[\s\-:]+\|/)) continue;
            tableRows.push(line);
            // Check if next line is not a table
            if (i === lines.length - 1 || !lines[i + 1].trim().startsWith('|')) {
                html += renderTable(tableRows);
                inTable = false;
                tableRows = [];
            }
            continue;
        }

        // H3
        if (line.startsWith('### ')) {
            if (inList) { html += listType === 'ul' ? '</ul>' : '</ol>'; inList = false; }
            html += `<h3>${markdownInlineToHtml(line.slice(4))}</h3>`;
            continue;
        }

        // Blockquote
        if (line.startsWith('> ')) {
            if (inList) { html += listType === 'ul' ? '</ul>' : '</ol>'; inList = false; }
            html += `<blockquote><p>${markdownInlineToHtml(line.slice(2))}</p></blockquote>`;
            continue;
        }

        // Unordered list
        if (line.startsWith('- ')) {
            if (!inList || listType !== 'ul') {
                if (inList) html += listType === 'ul' ? '</ul>' : '</ol>';
                html += '<ul>';
                inList = true;
                listType = 'ul';
            }
            html += `<li>${markdownInlineToHtml(line.slice(2))}</li>`;
            continue;
        }

        // Ordered list
        const olMatch = line.match(/^(\d+)\.\s+/);
        if (olMatch) {
            if (!inList || listType !== 'ol') {
                if (inList) html += listType === 'ul' ? '</ul>' : '</ol>';
                html += '<ol>';
                inList = true;
                listType = 'ol';
            }
            html += `<li>${markdownInlineToHtml(line.slice(olMatch[0].length))}</li>`;
            continue;
        }

        // Regular paragraph
        if (inList) { html += listType === 'ul' ? '</ul>' : '</ol>'; inList = false; }
        html += `<p>${markdownInlineToHtml(line)}</p>`;
    }

    if (inList) html += listType === 'ul' ? '</ul>' : '</ol>';
    return html;
}

function renderTable(rows) {
    if (rows.length === 0) return '';
    let html = '<table>';
    rows.forEach((row, idx) => {
        const cells = row.split('|').filter(c => c.trim() !== '');
        const tag = idx === 0 ? 'th' : 'td';
        html += '<tr>';
        cells.forEach(cell => {
            html += `<${tag}>${markdownInlineToHtml(cell.trim())}</${tag}>`;
        });
        html += '</tr>';
    });
    html += '</table>';
    return html;
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
function toSlug(str) {
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
}

function capitalize(str) {
    return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

// ============================================================
// GEMINI API INTEGRATION
// ============================================================
async function callGemini(outlineMd, apiKey, tone, wordCount) {
    const prompt = `Bạn là một Content Writer SEO thực chiến tại Việt Nam.

Viết MỘT BÀI VIẾT HOÀN CHỈNH dựa trên dàn ý bên dưới.

QUY TẮC BẮT BUỘC:
1. Trả về 100% HTML thuần (dùng <h2>, <h3>, <strong>, <p>, <ul>, <li>, <table>). TUYỆT ĐỐI KHÔNG dùng Markdown (cấm *, **, #, -).
2. GIỚI HẠN TỐI ĐA ${wordCount} từ. Viết súc tích, đủ ý, KHÔNG lan man.
3. Giọng văn tự nhiên, gần gũi như đang nói chuyện với người đọc bình thường – KHÔNG dùng giọng "chuyên gia cao siêu", không viết hoa toàn bộ heading, không dùng từ ngữ quá trang trọng.
4. Tự đặt lại tiêu đề <h2> ngắn gọn, tự nhiên, chuẩn SEO (VD: "Cách lắp van 1 chiều bình nóng lạnh đúng cách"). KHÔNG giữ nguyên tiêu đề dài dòng từ dàn ý.
5. In đậm (<strong>) từ khóa chính ở đoạn mở đầu và đoạn kết. Từ khóa phụ rải tự nhiên vào các heading phụ.
6. Cuối bài, thêm một bảng (<table>) tiêu đề "Bảng gợi ý tạo ảnh SEO" gồm 2 cột: "Vị trí chèn ảnh" và "Prompt tiếng Anh chi tiết (Midjourney/DALL-E)". Gợi ý 3-5 ảnh.
7. KHÔNG bọc trong <html>, <head>, <body>. KHÔNG bọc \`\`\`html. Bắt đầu thẳng bằng <h2>.
8. KHÔNG viết câu mào đầu kiểu "Dưới đây là bài viết...".

DÀN Ý:
${outlineMd}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: "You are a practical SEO writer. Always reply in Vietnamese. Keep articles under the word limit. Use a friendly, natural tone." }] }
        })
    });
    
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error?.message || 'Lỗi gọi API Google');
    }
    
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
}

// ============================================================
// OPENROUTER API INTEGRATION
// ============================================================
async function callOpenRouter(outlineMd, apiKey, model, tone, wordCount) {
    const prompt = `Bạn là một Content Writer SEO thực chiến tại Việt Nam.

Viết MỘT BÀI VIẾT HOÀN CHỈNH dựa trên dàn ý bên dưới.

QUY TẮC BẮT BUỘC:
1. Trả về 100% HTML thuần (dùng <h2>, <h3>, <strong>, <p>, <ul>, <li>, <table>). TUYỆT ĐỐI KHÔNG dùng Markdown (cấm *, **, #, -).
2. GIỚI HẠN TỐI ĐA ${wordCount} từ. Viết súc tích, đủ ý, KHÔNG lan man.
3. Giọng văn tự nhiên, gần gũi như đang nói chuyện với người đọc bình thường – KHÔNG dùng giọng "chuyên gia cao siêu", không viết hoa toàn bộ heading, không dùng từ ngữ quá trang trọng.
4. Tự đặt lại tiêu đề <h2> ngắn gọn, tự nhiên, chuẩn SEO (VD: "Cách lắp van 1 chiều bình nóng lạnh đúng cách"). KHÔNG giữ nguyên tiêu đề dài dòng từ dàn ý.
5. In đậm (<strong>) từ khóa chính ở đoạn mở đầu và đoạn kết. Từ khóa phụ rải tự nhiên vào các heading phụ.
6. Cuối bài, thêm một bảng (<table>) tiêu đề "Bảng gợi ý tạo ảnh SEO" gồm 2 cột: "Vị trí chèn ảnh" và "Prompt tiếng Anh chi tiết (Midjourney/DALL-E)". Gợi ý 3-5 ảnh.
7. KHÔNG bọc trong <html>, <head>, <body>. KHÔNG bọc \`\`\`html. Bắt đầu thẳng bằng <h2>.
8. KHÔNG viết câu mào đầu kiểu "Dưới đây là bài viết...".

DÀN Ý:
${outlineMd}`;

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'HTTP-Referer': 'https://vuatho.com',
            'X-Title': 'Vua Tho Content Engine',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: model || 'google/gemini-2.5-flash',
            messages: [
                { role: "system", content: "You are a practical SEO writer. Always reply in Vietnamese. Keep articles under the word limit. Use a friendly, natural tone." },
                { role: "user", content: prompt }
            ]
        })
    });
    
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error?.message || 'Lỗi gọi API OpenRouter');
    }
    
    const data = await res.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('API trả về dữ liệu rỗng');
    }
    return data.choices[0].message.content;
}

// ============================================================
// MAIN GENERATE FUNCTION
// ============================================================
async function generateArticles() {
    const brand = document.getElementById('brandName').value.trim() || 'Vua Thợ';
    const domain = document.getElementById('serviceDomain').value.trim();
    const websiteUrl = document.getElementById('websiteUrl').value.trim();
    const mainKwText = document.getElementById('mainKeywords').value.trim();
    const subKwText = document.getElementById('subKeywords').value.trim();
    const template = document.getElementById('articleTemplate').value;
    const tone = document.querySelector('input[name="tone"]:checked')?.value || 'expert';
    const ctaText = document.getElementById('ctaText').value.trim();
    const aiProvider = document.getElementById('aiProvider')?.value || 'gemini';
    const apiKey = aiProvider === 'gemini' 
        ? document.getElementById('geminiApiKey')?.value.trim() 
        : document.getElementById('openrouterApiKey')?.value.trim();
    const orModel = document.getElementById('openrouterModel')?.value.trim() || 'google/gemini-2.5-flash';

    if (!mainKwText) {
        showToast('Vui lòng nhập ít nhất 1 từ khóa chính!', 'error');
        return;
    }

    const mainKeywords = mainKwText.split('\n').map(k => k.trim()).filter(k => k);
    const subKeywordsLines = subKwText.split('\n');

    if (mainKeywords.length === 0) {
        showToast('Không tìm thấy từ khóa hợp lệ!', 'error');
        return;
    }

    // Button state
    const btn = document.getElementById('btnGenerate');
    if (btn.classList.contains('generating')) return; // Prevent double click
    btn.classList.add('generating');
    btn.querySelector('span').textContent = 'Đang xử lý (Chờ AI)...';

    // Clear previous
    state.articles = [];
    state.currentArticle = 0;

    const templateEngine = TEMPLATES[template];
    let generated = 0;

    for (let index = 0; index < mainKeywords.length; index++) {
        updateQueueUI(mainKeywords, index);

        const kw = mainKeywords[index];
        const subKw = subKeywordsLines[index] || '';
        const article = templateEngine.generateOutline(kw, subKw, brand, domain, tone);
        const rawMarkdown = renderArticleMarkdown(article, ctaText, websiteUrl);
        const wordCount = document.getElementById('minWords')?.value || '2000';

        if (apiKey) {
            try {
                let fullContent = '';
                if (aiProvider === 'gemini') {
                    fullContent = await callGemini(rawMarkdown, apiKey, tone, wordCount);
                } else {
                    fullContent = await callOpenRouter(rawMarkdown, apiKey, orModel, tone, wordCount);
                }
                
                // Remove Markdown codeblocks sometimes returned by AI despite instructions
                fullContent = fullContent.replace(/^```html\s*/i, '').replace(/\s*```$/i, '').trim();

                article.markdownContent = fullContent; // Stores raw HTML in this field if AI is used
                article.htmlContent = `<div class="seo-meta-box"><div class="meta-title">${escapeHtml(article.metaTitle)}</div><div class="meta-url">${escapeHtml(websiteUrl)}/${escapeHtml(article.slug)}</div><div class="meta-desc">${escapeHtml(article.metaDesc)}</div></div><div class="rendered-article">${fullContent}</div>`;
            } catch (e) {
                showToast(`⚠️ Lỗi AI bài ${index + 1}: ${e.message}. Dùng outline dụ phòng.`, 'error');
                article.markdownContent = rawMarkdown;
                article.htmlContent = renderArticleHTML(article, ctaText, websiteUrl);
            }
        } else {
            await new Promise(r => setTimeout(r, 400)); // Fallback offline delay
            article.markdownContent = rawMarkdown;
            article.htmlContent = renderArticleHTML(article, ctaText, websiteUrl);
        }

        article.createdAt = new Date().toLocaleString('vi-VN');
        state.articles.push(article);
        generated++;

        // Update queue
        updateQueueUI(mainKeywords, generated);
        updateArticleTabs();

        // Show first article
        if (generated === 1) {
            showArticle(0);
        }
    }

    // All done
    btn.classList.remove('generating');
    btn.querySelector('span').textContent = 'Tạo Tất Cả Bài Viết';
    state.totalGenerated += generated;
    document.getElementById('totalArticles').textContent = state.totalGenerated;
    document.getElementById('queueBadge').textContent = generated;

    // Save to history
    saveToHistory(mainKeywords, template);

    showToast(`✅ Đã tạo xong ${generated} bài viết!`, 'success');
}

// ============================================================
// UI UPDATE FUNCTIONS
// ============================================================
function updateArticleTabs() {
    const tabsContainer = document.getElementById('articleTabs');
    tabsContainer.innerHTML = '';

    state.articles.forEach((article, idx) => {
        const tab = document.createElement('button');
        tab.className = `article-tab${idx === state.currentArticle ? ' active' : ''}`;
        tab.innerHTML = `<span class="tab-status done"></span>${escapeHtml(article.mainKeyword)}`;
        tab.onclick = () => showArticle(idx);
        tabsContainer.appendChild(tab);
    });
}

function showArticle(index) {
    state.currentArticle = index;
    const article = state.articles[index];
    if (!article) return;

    document.getElementById('articlePreview').innerHTML = article.htmlContent;

    // Update active tab
    document.querySelectorAll('.article-tab').forEach((tab, i) => {
        tab.classList.toggle('active', i === index);
    });
}

function updateQueueUI(keywords, completed) {
    const queueList = document.getElementById('queueList');
    queueList.innerHTML = '';

    keywords.forEach((kw, i) => {
        const item = document.createElement('div');
        item.className = 'queue-item';

        const isDone = i < completed;
        const isProcessing = i === completed;

        item.innerHTML = `
            <div class="queue-item-number">${i + 1}</div>
            <div class="queue-item-info">
                <div class="queue-item-title">${escapeHtml(kw)}</div>
                <div class="queue-item-sub">${isDone ? 'Đã tạo xong' : isProcessing ? 'Đang xử lý...' : 'Chờ xử lý'}</div>
            </div>
            <span class="queue-item-status ${isDone ? 'status-done' : isProcessing ? 'status-processing' : 'status-pending'}">
                ${isDone ? 'Done' : isProcessing ? 'Processing' : 'Pending'}
            </span>
        `;
        queueList.appendChild(item);
    });
}

// ============================================================
// COPY & DOWNLOAD
// ============================================================
async function copyCurrentArticle() {
    const article = state.articles[state.currentArticle];
    if (!article) {
        showToast('Chưa có bài viết nào để copy!', 'error');
        return;
    }

    try {
        const htmlBlob = new Blob([article.htmlContent], { type: 'text/html' });
        const plainBlob = new Blob([article.markdownContent], { type: 'text/plain' });
        const clipboardItem = new ClipboardItem({
            'text/html': htmlBlob,
            'text/plain': plainBlob
        });
        await navigator.clipboard.write([clipboardItem]);
        showToast('📋 Đã copy nội dung chuẩn Heading (Hỗ trợ Paste giữ nguyên định dạng)!', 'success');
    } catch (err) {
        navigator.clipboard.writeText(article.markdownContent).then(() => {
            showToast('📋 Đã copy (Dạng văn bản thuần)!', 'success');
        }).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = article.markdownContent;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('📋 Đã copy!', 'success');
        });
    }
}

function downloadCurrentArticle() {
    const article = state.articles[state.currentArticle];
    if (!article) {
        showToast('Chưa có bài viết nào để tải!', 'error');
        return;
    }
    downloadFile(`${article.slug}.md`, article.markdownContent);
    showToast(`⬇️ Đã tải ${article.slug}.md`, 'success');
}

function downloadAllArticles() {
    if (state.articles.length === 0) {
        showToast('Chưa có bài viết nào để tải!', 'error');
        return;
    }

    state.articles.forEach(article => {
        downloadFile(`${article.slug}.md`, article.markdownContent);
    });
    showToast(`⬇️ Đã tải ${state.articles.length} bài viết!`, 'success');
}

function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ============================================================
// HISTORY
// ============================================================
function saveToHistory(keywords, template) {
    const entry = {
        id: Date.now(),
        keywords: keywords,
        template: TEMPLATES[template]?.name || template,
        count: keywords.length,
        createdAt: new Date().toLocaleString('vi-VN'),
        articles: state.articles.map(a => ({
            title: a.title,
            slug: a.slug,
            mainKeyword: a.mainKeyword,
            markdown: a.markdownContent
        }))
    };

    state.history.unshift(entry);

    // Save to localStorage
    try {
        localStorage.setItem('seo_engine_history', JSON.stringify(state.history));
    } catch (e) { /* ignore */ }

    updateHistoryUI();
}

function loadHistory() {
    try {
        const saved = localStorage.getItem('seo_engine_history');
        if (saved) {
            state.history = JSON.parse(saved);
            // Compute total generated
            state.totalGenerated = state.history.reduce((sum, h) => sum + h.count, 0);
            document.getElementById('totalArticles').textContent = state.totalGenerated;
            updateHistoryUI();
        }
    } catch (e) { /* ignore */ }
}

function updateHistoryUI() {
    const list = document.getElementById('historyList');
    if (state.history.length === 0) {
        list.innerHTML = `<div class="empty-state"><div class="empty-icon"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg></div><p>Chưa có bài viết nào đã tạo</p></div>`;
        return;
    }

    list.innerHTML = '';
    state.history.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
            <div class="history-item-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
            </div>
            <div class="history-item-info">
                <div class="history-item-title">${entry.count} bài • ${escapeHtml(entry.template)}</div>
                <div class="history-item-meta">${escapeHtml(entry.createdAt)} • ${entry.keywords.slice(0, 3).join(', ')}${entry.keywords.length > 3 ? '...' : ''}</div>
            </div>
            <div class="history-item-actions">
                <button class="btn-icon" onclick="reloadHistory(${entry.id})" title="Xem lại">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                </button>
            </div>
        `;
        list.appendChild(item);
    });
}

function reloadHistory(id) {
    const entry = state.history.find(h => h.id === id);
    if (!entry) return;

    // Reconstruct articles for preview
    state.articles = entry.articles.map(a => ({
        ...a,
        markdownContent: a.markdown,
        htmlContent: `<div class="rendered-article"><pre style="white-space:pre-wrap;color:var(--text-secondary);font-family:var(--font-family);line-height:1.8;">${escapeHtml(a.markdown)}</pre></div>`
    }));
    state.currentArticle = 0;

    // Switch to generator tab
    switchTab('generator');
    updateArticleTabs();
    showArticle(0);
    showToast(`📂 Đã tải lại ${entry.count} bài viết từ lịch sử`, 'success');
}

function clearHistory() {
    if (!confirm('Bạn có chắc muốn xóa toàn bộ lịch sử?')) return;
    state.history = [];
    localStorage.removeItem('seo_engine_history');
    updateHistoryUI();
    showToast('🗑️ Đã xóa lịch sử', 'success');
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const iconSvg = type === 'success'
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';

    toast.innerHTML = `
        <span class="toast-icon ${type}">${iconSvg}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================================
// NAVIGATION
// ============================================================
function switchTab(tabId) {
    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === tabId);
    });

    // Update content
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.toggle('active', tab.id === `tab-${tabId}`);
    });

    // Update title
    const titles = {
        generator: 'Tạo Bài Viết SEO',
        queue: 'Hàng Đợi Xử Lý',
        history: 'Lịch Sử Bài Viết',
        settings: 'Cấu Hình'
    };
    document.getElementById('pageTitle').textContent = titles[tabId] || '';
}

// ============================================================
// EVENT LISTENERS
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    // Load history
    loadHistory();

    // Load API Key
    const apiKeyInput = document.getElementById('geminiApiKey');
    if (apiKeyInput) {
        if (localStorage.getItem('gemini_api_key')) {
            apiKeyInput.value = localStorage.getItem('gemini_api_key');
        }
        apiKeyInput.addEventListener('input', () => {
            localStorage.setItem('gemini_api_key', apiKeyInput.value.trim());
        });
    }

    // OpenRouter Settings
    const orApiKeyInput = document.getElementById('openrouterApiKey');
    if (orApiKeyInput) {
        if (localStorage.getItem('openrouter_api_key')) orApiKeyInput.value = localStorage.getItem('openrouter_api_key');
        orApiKeyInput.addEventListener('input', () => localStorage.setItem('openrouter_api_key', orApiKeyInput.value.trim()));
    }
    const orModelInput = document.getElementById('openrouterModel');
    if (orModelInput) {
        if (localStorage.getItem('openrouter_model')) orModelInput.value = localStorage.getItem('openrouter_model');
        orModelInput.addEventListener('input', () => localStorage.setItem('openrouter_model', orModelInput.value.trim()));
    }

    // Provider UI Toggle
    const providerSelect = document.getElementById('aiProvider');
    if (providerSelect) {
        if (localStorage.getItem('ai_provider')) providerSelect.value = localStorage.getItem('ai_provider');
        const toggleUI = () => {
            document.getElementById('geminiSettings').style.display = providerSelect.value === 'gemini' ? 'block' : 'none';
            document.getElementById('openrouterSettings').style.display = providerSelect.value === 'openrouter' ? 'block' : 'none';
        };
        providerSelect.addEventListener('change', () => {
            localStorage.setItem('ai_provider', providerSelect.value);
            toggleUI();
        });
        toggleUI();
    }

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchTab(item.dataset.tab);
        });
    });

    // Keyword counter
    const mainKwInput = document.getElementById('mainKeywords');
    mainKwInput.addEventListener('input', () => {
        const count = mainKwInput.value.trim().split('\n').filter(k => k.trim()).length;
        document.getElementById('keywordCount').textContent = count;
    });

    // Tone chips
    document.querySelectorAll('.tone-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.tone-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });

    // Mobile menu
    document.getElementById('menuToggle')?.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });

    // Close sidebar on outside click (mobile)
    document.querySelector('.main-content')?.addEventListener('click', () => {
        document.getElementById('sidebar').classList.remove('open');
    });
});
