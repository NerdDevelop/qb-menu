-- Copyright (c) Nerd - All Rights Reserved
-- Author: Nerd <nerd.developer.com@gmail.com> | v1.0.0
-- Unauthorized copying, modification, distribution, or sale is prohibited.

Config = Config or {}

-- موضع المنيو على الشاشة
-- 'right'  = على اليمين (الوضع الأصلي حق qb-menu)
-- 'left'   = على اليسار
-- 'center' = منتصف الشاشة
Config.Position = 'right'

-- يقفل المنيو بزر ESC أو Backspace (true / false)
Config.CloseOnEsc = true

-- شغّل أنميشن الفتح والإغلاق (true / false)
Config.Animations = true

-- نقل التركيز بأزرار الأسهم و Enter (true / false)
Config.KeyboardNav = true

-- النصوص اللي يشوفها اللاعب
-- علامات التنسيق: %s = نص، %d = رقم، %.2f = عشري
Config.Lang = {
    brand       = 'MENU',                 -- اسم البراند فوق المنيو لو ما جا header مخصص من السكربت
    footer      = 'NERD',                 -- التوقيع الصغير تحت المنيو
    sub_default = 'Select an option',     -- النص اللي تحت البراند لو ما جا txt
    empty       = 'No options available', -- يطلع لما القائمة تكون فاضية
    close_tip   = 'Close (ESC)',          -- tooltip زر الإقفال (فوق على اليمين)
    focus_label = 'Give Menu Focus',      -- اسم الكي ماب اللي يظهر للاعب في إعدادات اللعبة
}

-- توقيتات داخلية (كلها بالميلي ثانية ما عدا اللي مكتوب فوقه)
Config.Timings = {
    submenu_delay = 50,  -- تأخير بسيط قبل ما يفتح submenu من كليك (يخلي الترانزيشن نظيف)
    close_anim    = 160, -- مدة أنميشن الإغلاق (لازم تطابق CSS)
    slide_anim    = 240, -- مدة الترانزيشن بين قائمتين (لازم تطابق CSS)
    ripple        = 650, -- مدة موجة الكليك (ripple)
    press         = 80,  -- مدة سكيل الضغطة على العنصر
}

-- صوت الكليك على عنصر القائمة
-- نفس الصوت الأصلي حق qb-menu
Config.Sound = {
    name = 'Highlight_Cancel',                -- اسم الصوت داخل اللعبة
    set  = 'DLC_HEIST_PLANNING_BOARD_SOUNDS', -- المجموعة اللي يطلع منها الصوت
}

-- إعدادات الانفنتري (للتحويل من اسم item إلى صورة)
-- لما اللاعب يحط v.icon = 'bread' وفيه item بهذا الاسم، نبدله بصورته من الانفنتري
Config.Inventory = {
    resource = 'qb-inventory',                    -- اسم رسورس الانفنتري
    images   = 'nui://qb-inventory/html/images/', -- البادئة الكاملة لمسار الصور
}

-- كي ماب التركيز (يستخدم لما يجي header فقط)
-- LMENU = Left Alt
Config.KeyMap = {
    input = 'keyboard', -- نوع المدخل: 'keyboard' للوحة المفاتيح
    key   = 'LMENU',    -- الزر الافتراضي (اللاعب يقدر يغيره من إعدادات اللعبة)
}

-- اسم كومند الكي ماب
-- لا تغيره لو فيه سكربت ثاني يستخدمه
Config.KeyMapCmd = 'playerfocus'

-- بروتوكول الرسائل بين Lua و NUI
-- لازم القيم تطابق اللي في script.js بالضبط
Config.Actions = {
    open  = 'OPEN_MENU',   -- يفتح منيو جديدة
    close = 'CLOSE_MENU',  -- يقفل المنيو
    head  = 'SHOW_HEADER', -- يعرض header فقط بدون كليكات
}

-- اسم رسورس الكور
Config.Core = 'qb-core'

-- أسماء الأحداث (events)
-- مقفلة عشان كل السكربتات الثانية اللي تستعمل qb-menu تشتغل من غير تعديل
Config.Events = {
    open_menu       = 'qb-menu:client:openMenu',    -- لما سكربت ثاني يطلب فتح منيو
    close_menu      = 'qb-menu:client:closeMenu',   -- لما سكربت ثاني يطلب إقفال
    menu_closed     = 'qb-menu:client:menuClosed',  -- يطلق لما اللاعب يقفل المنيو
    core_update     = 'QBCore:Client:UpdateObject', -- تحديث كائن الكور
    qb_call_command = 'QBCore:CallCommand',         -- تنفيذ كومند QBCore من السيرفر
}
