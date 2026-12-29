import {BuildOptions} from "./types/config";
import type { Configuration as DevServerConfiguration } from "webpack-dev-server";

export function buildDevServer(options: BuildOptions): DevServerConfiguration {
    return {
        port: options.port,
        host: '0.0.0.0',
        open: true,
        historyApiFallback: true,
        hot: true,
        allowedHosts: 'all',
    }
}

