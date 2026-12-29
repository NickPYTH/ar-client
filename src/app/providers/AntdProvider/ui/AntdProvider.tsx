import ruRU from "antd/locale/ru_RU";
import {FC} from "react";
import {ConfigProvider} from "antd";

const AntdProvider: FC = ({children}) => {
    return (
        <ConfigProvider
            locale={ruRU}
            theme={{
                token: {
                    colorPrimary: "#1f4e79",
                    colorBgLayout: "#d5dee8",
                    colorBgContainer: "#ffffff",
                    colorBorder: "#6d7d90",
                    colorBorderSecondary: "#8b98a8",
                    colorText: "#1b2836",
                    colorTextSecondary: "#3d4d5c",
                    borderRadius: 6,
                    fontFamily: "Roboto, Segoe UI, sans-serif",
                },
                components: {
                    Table: {
                        headerBg: "#d9e3ee",
                        headerColor: "#1b2836",
                        borderColor: "#6d7d90",
                        rowHoverBg: "#e8eef6",
                        cellPaddingInline: 12,
                        cellPaddingBlock: 10,
                    },
                    Card: {
                        colorBorderSecondary: "#6d7d90",
                    },
                    Menu: {
                        horizontalItemSelectedColor: "#ffffff",
                    },
                    Button: {
                        defaultBorderColor: "#6d7d90",
                    },
                },
            }}
        >
            {children}
        </ConfigProvider>
    )
}

export default AntdProvider;
