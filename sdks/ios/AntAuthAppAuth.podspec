Pod::Spec.new do |s|
  s.name = 'AntAuthAppAuth'; s.version = '0.1.0'; s.summary = 'Private namespaced AppAuth 3.0.0 with protocol logging disabled'
  s.homepage = 'https://github.com/openid/AppAuth-iOS'; s.license = { :type => 'Apache-2.0', :file => 'Vendor/AppAuth/LICENSE' }; s.author = 'AntAuth'
  s.source = { :git => 'https://github.com/shenyubao/antauth-sdks.git', :tag => "v#{s.version}" }
  s.platform = :ios, '17.4'; s.module_name = 'AntAuthAppAuth'
  s.source_files = 'Vendor/AppAuth/Sources/AppAuthCore/**/*.{h,m}', 'Vendor/AppAuth/Sources/AppAuth/iOS/**/*.{h,m}'
  s.public_header_files = 'Vendor/AppAuth/Sources/AppAuthCore/**/*.h', 'Vendor/AppAuth/Sources/AppAuth/iOS/**/*.h'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'HEADER_SEARCH_PATHS' => '$(inherited) "${PODS_TARGET_SRCROOT}/Vendor/AppAuth/Sources/AppAuthCore" "${PODS_TARGET_SRCROOT}/Vendor/AppAuth/Sources/AppAuth/iOS"' }
  s.frameworks = 'Foundation', 'Security', 'SafariServices', 'AuthenticationServices'
end
