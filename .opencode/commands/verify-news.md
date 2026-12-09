---
description: Lập hồ sơ kiểm chứng cho một đề tài
agent: fact-checker
---
Kiểm chứng đề tài cụ thể: `$ARGUMENTS` (candidate ID, slug hoặc tên sự kiện rõ ràng). Nếu trống hoặc chỉ ghi `daily-pack`, dừng và yêu cầu truyền ID/đề tài cụ thể; không gom mơ hồ nhiều candidate vào một hồ sơ. Với candidate ID có trong `data/research/YYYY-MM-DD/candidates.json`, ưu tiên `/verify-candidate <candidate_id> <date>`. Dùng RSS MCP để tìm thêm bài độc lập và Fetch MCP để đọc các URL công khai. Trả về: tóm tắt sự kiện; timeline; bảng claim/source/status; điểm mâu thuẫn; câu chữ được phép khẳng định; câu chữ không nên dùng. Nếu chưa có hai nguồn độc lập, ghi rõ.
