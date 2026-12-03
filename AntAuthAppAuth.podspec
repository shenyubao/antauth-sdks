Pod::Spec.new do |s|
  s.name = 'AntAuthAppAuth'
  s.version = '0.1.0'
  s.summary = 'Private namespaced AppAuth 3.0.0 with protocol logging disabled for AntAuth'
  s.homepage = 'https://auth.qianhome.cn/docs'
  s.license = { :type => 'Apache-2.0', :file => 'sdks/ios/Vendor/AppAuth/LICENSE' }
  s.author = { 'AntAuth' => 'system@qianhome.cn' }
  s.source = { :git => 'https://github.com/shenyubao/antauth-sdks.git', :tag => "v#{s.version}" }
  s.platform = :ios, '17.4'
  s.module_name = 'AntAuthAppAuth'
  s.source_files = 'sdks/ios/Vendor/AppAuth/Sources/AppAuthCore/**/*.{h,m}', 'sdks/ios/Vendor/AppAuth/Sources/AppAuth/iOS/**/*.{h,m}'
  s.public_header_files = 'sdks/ios/Vendor/AppAuth/Sources/AppAuthCore/**/*.h', 'sdks/ios/Vendor/AppAuth/Sources/AppAuth/iOS/**/*.h'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'HEADER_SEARCH_PATHS' => '$(inherited) "${PODS_TARGET_SRCROOT}/sdks/ios/Vendor/AppAuth/Sources/AppAuthCore" "${PODS_TARGET_SRCROOT}/sdks/ios/Vendor/AppAuth/Sources/AppAuth/iOS"'
  }
  s.frameworks = 'Foundation', 'Security', 'SafariServices', 'AuthenticationServices'
end
