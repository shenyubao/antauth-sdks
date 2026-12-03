require 'json'
package = JSON.parse(File.read(File.join(__dir__, 'package.json')))
Pod::Spec.new do |s|
  s.name = 'AntAuthReactNative'; s.version = package['version']; s.summary = package['description']
  s.homepage = 'https://auth.qianhome.cn/docs'; s.license = { :type => 'MIT' }; s.author = 'AntAuth'
  s.source = { :git => 'https://github.com/shenyubao/antauth-sdks.git', :tag => "v#{s.version}" }; s.platform = :ios, '17.4'; s.swift_version = '5.9'
  s.source_files = 'ios/**/*.{h,m,mm,swift}'; s.dependency 'AntAuth', '0.1.0'; install_modules_dependencies(s)
end
