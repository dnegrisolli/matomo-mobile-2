// Apply to the generated project only. Use the original transparent artwork
// instead of the opaque launch images Titanium derives from the App Store icon.
const fs = require('fs');
const path = require('path');
module.exports = function launch(project, generated) {
    const file = path.join(generated, 'LaunchScreen.storyboard');
    const assets = path.join(generated, 'Assets.xcassets');
    const logo = path.join(assets, 'MatomoLaunch.imageset');
    for (const target of [file, assets]) {
        if (!fs.realpathSync(target).startsWith(fs.realpathSync(generated) + path.sep))
            throw Error('Unexpected launch resource path');
    }
    let xml = fs.readFileSync(file, 'utf8');
    if (!xml.includes('systemColor="systemBackgroundColor"')) {
        xml = xml.replace(/<color key="backgroundColor"[^>]*\/>/,
            '<color key="backgroundColor" systemColor="systemBackgroundColor"/>')
            .replace('</resources>', '<systemColor name="systemBackgroundColor"><color white="1" alpha="1" colorSpace="custom" customColorSpace="genericGamma22GrayColorSpace"/></systemColor>\n    </resources>')
            .replace('</dependencies>', '<capability name="System colors in document resources" minToolsVersion="11.0"/>\n    </dependencies>');
    }
    xml = xml.replace(/"LaunchLogo"/g, '"MatomoLaunch"');
    if (!xml.includes('systemColor="systemBackgroundColor"') || !xml.includes('image="MatomoLaunch"'))
        throw Error('Unsupported Titanium launch storyboard');
    fs.mkdirSync(logo, {recursive:true});
    if (fs.lstatSync(logo).isSymbolicLink()) throw Error('Unexpected image set');
    fs.copyFileSync(path.join(project, 'DefaultIcon-ios.png'), path.join(logo, 'Logo.png'));
    fs.writeFileSync(path.join(logo, 'Contents.json'), JSON.stringify({
        images:[{idiom:'universal', filename:'Logo.png', scale:'1x'}],
        info:{author:'xcode', version:1}
    }));
    fs.writeFileSync(file, xml);
};
if (require.main === module) module.exports(process.cwd(), process.argv[2]);
