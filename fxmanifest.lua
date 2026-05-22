-- Copyright (c) Nerd - All Rights Reserved
-- Author: Nerd <nerd.developer.com@gmail.com> | v1.0.0
-- Unauthorized copying, modification, distribution, or sale is prohibited.

fx_version 'cerulean'
game 'gta5'

author 'Nerd'
description 'drop-in qb-menu replacement, plug it in and your old menus just keep working with a cleaner look'
version '1.0.0'
lua54 'yes'

ui_page 'html/index.html'

shared_scripts {
    'config.lua'
}

client_scripts {
    'client.lua'
}

files {
    'html/index.html',
    'html/style.css',
    'html/script.js'
}
