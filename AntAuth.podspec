Pod::Spec.new do |s|
  s.name = 'AntAuth'
  s.version = '0.1.0'
  s.summary = 'AntAuth native transaction SDK and SwiftUI authentication interface'
  s.homepage = 'https://auth.qianhome.cn/docs'
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = { 'AntAuth' => 'system@qianhome.cn' }
  s.source = { :git => 'https://github.com/shenyubao/antauth-sdks.git', :tag => "v#{s.version}" }
  s.platform = :ios, '17.4'
  s.swift_version = '5.9'
  s.source_files = 'sdks/ios/Sources/AntAuth/*.swift'
  s.dependency 'AntAuthSupport', '0.1.0'
  s.dependency 'AntAuthAppAuth', '0.1.0'
  s.frameworks = 'SwiftUI', 'WebKit', 'AuthenticationServices', 'Security', 'CryptoKit'
end
