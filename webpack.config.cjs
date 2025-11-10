const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const Dotenv = require('dotenv-webpack');

module.exports = (env, argv) => {
    const isProd = argv.mode === 'production';

    return {
        entry: './src/index.js',
        output: {
            path: path.resolve(__dirname, 'dist'),
            filename: isProd ? 'assets/js/[name].[contenthash].js' : 'assets/js/[name].js',
            assetModuleFilename: 'assets/media/[name].[contenthash][ext][query]',
            clean: true
        },
        module: {
            rules: [
                {
                    test: /\.html$/i,
                    loader: 'html-loader'
                },

                {
                    test: /\.m?js$/,
                    exclude: /node_modules/,
                    use: {
                        loader: 'babel-loader',
                        options: {
                            presets: [
                                ['@babel/preset-env', {useBuiltIns: 'usage', corejs: 3}]
                            ]
                        }
                    }
                },

                {
                    test: /\.s?css$/,
                    use: [
                        isProd ? MiniCssExtractPlugin.loader : 'style-loader',
                        {loader: 'css-loader', options: {importLoaders: 2}},
                        'postcss-loader',
                        'sass-loader'
                    ]
                },

                {
                    test: /\.(png|jpe?g|gif|webp|avif|ico)$/i,
                    type: 'asset/resource',
                    generator: {
                        filename: 'assets/images/[name].[contenthash][ext][query]'
                    }
                },

                {
                    test: /\.svg$/i,
                    type: 'asset/resource',
                    generator: {
                        filename: 'assets/images/[name].[contenthash][ext][query]'
                    }
                },

                {
                    test: /\.(woff2?|ttf|otf|eot)$/i,
                    type: 'asset/resource',
                    generator: {
                        filename: 'assets/fonts/[name].[contenthash][ext][query]'
                    }
                }
            ]
        },
        plugins: [
            new HtmlWebpackPlugin({
                template: 'src/index.html',
                minify: isProd && {
                    removeComments: true,
                    collapseWhitespace: true,
                    removeRedundantAttributes: true,
                    useShortDoctype: true,
                    removeEmptyAttributes: true,
                    removeStyleLinkTypeAttributes: true,
                    keepClosingSlash: true
                }
            }),
            new MiniCssExtractPlugin({
                filename: 'assets/css/[name].[contenthash].css'
            }),
            new Dotenv({
                path: '.env',
                systemvars: true,
                silent: true,
                allowEmptyValues: true
            })
        ],
        optimization: {
            minimize: isProd,
            minimizer: [
                new TerserPlugin({
                    extractComments: false,
                    terserOptions: {
                        format: {comments: false}
                    }
                }),
                new CssMinimizerPlugin({
                    minimizerOptions: {
                        preset: ['default', {discardComments: {removeAll: true}}]
                    }
                })
            ],
        },
        devServer: {
            static: path.resolve(__dirname, 'dist'),
            open: true,
            port: 3000,
            hot: true,
            client: {overlay: true}
        }
    };
};
