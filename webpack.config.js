const path = require('path');
const { VueLoaderPlugin } = require('vue-loader');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = (env = {}) => {
    const isProd = !env.debug;

    return {
        mode: 'production',
        entry: './src/plugin.js',
        output: {
            path: path.resolve(__dirname, 'dist'),
            filename: 'plugin-nickserv.js',
        },
        module: {
            rules: [
                {
                    test: /\.vue$/,
                    loader: 'vue-loader',
                },
                {
                    test: /\.js$/,
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env'],
                    },
                    include: [
                        path.join(__dirname, 'src'),
                    ],
                },
                {
                    test: /\.css$/,
                    use: ['style-loader', 'css-loader'],
                },
            ],
        },
        plugins: [
            new VueLoaderPlugin(),
            new CopyWebpackPlugin({
                patterns: [
                    {
                        from: path.resolve(__dirname, './res/locales'),
                        to: 'plugin-nickserv/locales/',
                        globOptions: {
                            ignore: ['**/.*'],
                        },
                    },
                ],
            }),
        ],
        devtool: isProd ? false : 'source-map',
        devServer: {
            static: path.join(__dirname, 'dist'),
            compress: true,
            port: 9000,
        },
    };
};
