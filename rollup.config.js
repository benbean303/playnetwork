import { babel } from '@rollup/plugin-babel';

const config = [{
    input: 'src/client/index.js',
    output: {
        file: 'dist/pn.js',
        format: 'esm'
    },
    treeshake: false,
    plugins: [
        babel({
            babelHelpers: 'bundled',
            babelrc: false,
            comments: false,
            compact: false,
            minified: false
        })
    ]
}, {
    input: 'src/client/network-entities/network-entity.js',
    output: {
        dir: 'dist',
        format: 'esm'
    },
    treeshake: false,
    plugins: [
        babel({ babelHelpers: 'bundled' })
    ]
}];

export default config;
