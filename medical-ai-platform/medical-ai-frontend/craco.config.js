const CracoAlias = require('craco-alias');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // This is the most important part - telling webpack to not 
      // treat imports inside node_modules (specifically MUI) as fully specified
      webpackConfig.module.rules.push({
        test: /\.m?js$/,
        include: /node_modules/,
        type: 'javascript/auto',
        resolve: {
          fullySpecified: false,
        },
      });

      // Add .js extension for imports inside packages
      webpackConfig.resolve.extensionAlias = {
        '.js': ['.js', '.tsx', '.ts', '.jsx'],
      };

      // Add resolve fallbacks
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        path: require.resolve('path-browserify'),
        stream: require.resolve('stream-browserify'),
      };

      return webpackConfig;
    },
  },
  plugins: [
    {
      plugin: CracoAlias,
      options: {
        source: 'tsconfig',
        baseUrl: './src',
        tsConfigPath: './tsconfig.json',
      },
    },
  ],
}; 