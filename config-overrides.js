const { override, overrideDevServer, fixBabelImports, addLessLoader } = require('customize-cra');

/**port and open are inntercepted in react-app-rewired and invalid. Set their value in .env file.
 * set Browser in .env file. For example, Chrome is `google chrome` on macOS, `google-chrome` on Linux and `chrome` on Windows.
 * @returns 
 */
const devServerConfig = () => config => {
    console.log(config);
    return {
        ...config,
        port: 3100,
        open: 'Google Chrome',
        proxy: [{
            context: ['/DataQualityReport'],
            target: 'http://10.230.219.34:6512/',
            logLevel: 'silent',
            secure: false,
            changeOrigin: true,
            ws: true,
            xfwd: true
        }]
    }
}

module.exports = {
    webpack: override(
        fixBabelImports('import', {
            libraryName: 'antd',
            libraryDirectory: 'es',
            style: true,
        }),
        addLessLoader({
            javascriptEnabled: true,
            modifyVars: {
                '@primary-color': "#209caf"
            }
        })
    ),
    devServer: overrideDevServer(
        devServerConfig()
    )
};
