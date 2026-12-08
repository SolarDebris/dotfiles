-- Dracula colors from the dotfiles Ghostty configuration.
-- Font, padding, selection and cursor text are client appearance settings.
local ghostty_dracula = {
    background = "#1e1f29",
    foreground = "#e6e6e6",
    cursor = "#bbbbbb",
    scheme = "dark",
    palette = {
        "0=#000000", "1=#ff5555", "2=#50fa7b", "3=#f1fa8c",
        "4=#bd93f9", "5=#ff79c6", "6=#8be9fd", "7=#bbbbbb",
        "8=#555555", "9=#ff5555", "10=#50fa7b", "11=#f1fa8c",
        "12=#bd93f9", "13=#ff79c6", "14=#8be9fd", "15=#ffffff",
    },
}

rex.action {
    name = "ghostty_dracula",
    title = "Apply Ghostty Dracula to Pane",
    run = function()
        return rex.block.call("com.superlogical.terminal", "set_theme", ghostty_dracula)
    end,
}
