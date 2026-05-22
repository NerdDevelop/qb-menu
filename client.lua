-- Copyright (c) Nerd - All Rights Reserved
-- Author: Nerd <nerd.developer.com@gmail.com> | v1.0.0
-- Unauthorized copying, modification, distribution, or sale is prohibited.

local QBCore = exports[Config.Core]:GetCoreObject()
RegisterNetEvent(Config.Events.core_update, function()
    QBCore = exports[Config.Core]:GetCoreObject()
end)

local headerShown = false
local sendData    = nil

-- يرجع مصفوفة 1-indexed نظيفة عشان NUI يستلمها كـ JS array مو object
local function clean(data)
    if type(data) ~= 'table' then return {} end
    local out, keys = {}, {}
    for k in pairs(data) do
        if type(k) == 'number' then keys[#keys+1] = k end
    end
    table.sort(keys)
    for _, k in ipairs(keys) do out[#out+1] = data[k] end
    return out
end

-- ترتيب أبجدي بحسب header. skipFirst يخلي أول صف ثابت كهيدر
local function sortByHeader(data, skipFirst)
    local first = data[1]
    if skipFirst then table.remove(data, 1) end
    table.sort(data, function(a, b)
        return tostring(a.header or '') < tostring(b.header or '')
    end)
    if skipFirst then table.insert(data, 1, first) end
    return data
end

-- لو الـ icon اسم item موجود في QBCore، نبدله بصورة الانفنتري الفعلية
local function resolveIcons(items)
    if not QBCore or not QBCore.Shared or not QBCore.Shared.Items then return end
    for _, v in pairs(items) do
        if v.icon then
            local it = QBCore.Shared.Items[tostring(v.icon)]
            if it and it.image
               and not string.find(it.image, '//')
               and not string.find(v.icon,    '//')
            then
                v.icon = Config.Inventory.images .. it.image
            end
        end
    end
end

local function focus(state)
    SetNuiFocus(state, state)
end

-- شيل function/userdata/thread قبل ما نرسل للـ NUI، عشان JSON ما يكسر
local function sanitize(items)
    local out = {}
    for i, item in ipairs(items) do
        local copy = {}
        for k, v in pairs(item) do
            local t = type(v)
            if t == 'table' then
                local sub = {}
                for sk, sv in pairs(v) do
                    local st = type(sv)
                    if st ~= 'function' and st ~= 'userdata' and st ~= 'thread' then
                        sub[sk] = sv
                    end
                end
                copy[k] = sub
            elseif t ~= 'function' and t ~= 'userdata' and t ~= 'thread' then
                copy[k] = v
            end
        end
        out[i] = copy
    end
    return out
end

-- بعض السكربتات (sultan-carmenu, ox_menu forks, rcore variants...) ترسل
-- { id, title, description, items, subMenu } بدل المصفوفة العادية. نكتشف ونحول.
local convAlt

local function isAltFmt(data)
    if type(data) ~= 'table' then return false end
    if data[1] ~= nil then return false end -- numeric index => standard format
    return type(data.items) == 'table'
        or data.title   ~= nil
        or data.subMenu ~= nil
        or data.id      ~= nil
end

local function convItem(item)
    local c = {
        header       = item.header or item.title or item.titleEn,
        txt          = item.txt or item.description or item.descriptionEn or item.text,
        icon         = item.icon,
        isMenuHeader = item.isMenuHeader,
        disabled     = item.disabled,
        hidden       = item.hidden,
        image        = item.image,
    }

    -- submenu => action يفتح اللي بعده
    if item.subMenu then
        local sub = item.subMenu
        c.params = {
            isAction = true,
            event = function()
                Citizen.SetTimeout(Config.Timings.submenu_delay, function()
                    exports[GetCurrentResourceName()]:openMenu(sub)
                end)
            end
        }
        return c
    end

    if item.params then
        c.params = item.params
        return c
    end

    -- اختصارات شائعة في السكربتات اللي تستخدم الصيغة البديلة
    if item.serverEvent then
        c.params = { event = item.serverEvent, isServer = true, args = item.args }
    elseif item.command then
        c.params = { event = item.command, isCommand = true }
    elseif item.event then
        c.params = { event = item.event, args = item.args }
    elseif item.action then
        c.params = { isAction = true, event = item.action, args = item.args }
    end

    return c
end

convAlt = function(data)
    local items = {}

    if data.title or data.titleEn or data.header then
        items[#items+1] = {
            header       = data.header or data.title or data.titleEn,
            txt          = data.txt or data.description or data.descriptionEn,
            icon         = data.icon,
            isMenuHeader = true,
        }
    end

    local raw = clean(data.items or {})
    for _, it in ipairs(raw) do
        items[#items+1] = convItem(it)
    end

    return items
end

-- meta block يتكرر في كل رسالة NUI، فجمعناه بفنكشن
local function metaPack()
    return {
        position  = Config.Position,
        animate   = Config.Animations,
        brand     = Config.Lang.brand,
        footer    = Config.Lang.footer,
        sub       = Config.Lang.sub_default,
        empty     = Config.Lang.empty,
        close_tip = Config.Lang.close_tip,
        timings   = Config.Timings,
    }
end

local function openMenu(data, sort, skipFirst)
    if not data or not next(data) then return end

    if isAltFmt(data) then data = convAlt(data) end

    data = clean(data)
    if sort then data = sortByHeader(data, skipFirst) end
    resolveIcons(data)

    focus(true)
    headerShown = false
    sendData    = data

    SendNUIMessage({
        action = Config.Actions.open,
        data   = sanitize(data),
        meta   = metaPack(),
    })
end

local function closeMenu()
    sendData    = nil
    headerShown = false
    focus(false)
    SendNUIMessage({ action = Config.Actions.close })
end

local function showHeader(data)
    if not data or not next(data) then return end

    if isAltFmt(data) then data = convAlt(data) end
    data = clean(data)
    resolveIcons(data)

    headerShown = true
    sendData    = data

    SendNUIMessage({
        action = Config.Actions.head,
        data   = sanitize(data),
        meta   = metaPack(),
    })
end

-- legacy net events (نفس أسماء qb-menu الأصلية)
RegisterNetEvent(Config.Events.open_menu, function(data, sort, skipFirst)
    openMenu(data, sort, skipFirst)
end)

RegisterNetEvent(Config.Events.close_menu, function()
    closeMenu()
end)

-- NUI callbacks
RegisterNUICallback('clickedButton', function(option, cb)
    if headerShown then headerShown = false end

    PlaySoundFrontend(-1, Config.Sound.name, Config.Sound.set, 1)
    focus(false)

    if sendData then
        local d = sendData[tonumber(option)]
        sendData = nil

        if d and d.action ~= nil then
            d.action()
            cb('ok')
            return
        end

        if d and d.params then
            local p = d.params
            if p.event then
                if p.isServer then
                    TriggerServerEvent(p.event, p.args)
                elseif p.isCommand then
                    ExecuteCommand(p.event)
                elseif p.isQBCommand then
                    TriggerServerEvent(Config.Events.qb_call_command, p.event, p.args)
                elseif p.isAction then
                    p.event(p.args)
                else
                    TriggerEvent(p.event, p.args)
                end
            end
        end
    end

    cb('ok')
end)

RegisterNUICallback('closeMenu', function(_, cb)
    headerShown = false
    sendData    = nil
    focus(false)
    cb('ok')
    TriggerEvent(Config.Events.menu_closed)
end)

-- لو المنيو هيدر فقط، اللاعب يقدر يرجع الفوكس بضغطة LMENU
RegisterCommand(Config.KeyMapCmd, function()
    if headerShown then
        SetNuiFocus(true, true)
    end
end)

RegisterKeyMapping(Config.KeyMapCmd, Config.Lang.focus_label, Config.KeyMap.input, Config.KeyMap.key)

-- cleanup عند توقف الرسورس
AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then
        focus(false)
        sendData    = nil
        headerShown = false
    end
end)

-- public exports (لا تغير الأسماء، فيه سكربتات تعتمد عليها)
exports('openMenu',   openMenu)
exports('closeMenu',  closeMenu)
exports('showHeader', showHeader)
